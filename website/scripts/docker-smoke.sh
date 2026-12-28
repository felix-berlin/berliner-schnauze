#!/usr/bin/env bash
# Smoke test for the Docker image: builds from an existing dist/, starts it via
# compose, waits for the healthcheck and checks routing, headers, redirects and
# the budgets for SQL statements, JS size, latency and memory.
# Usage: website/scripts/docker-smoke.sh   (needs a prior `pnpm build`)
set -euo pipefail
# compose.yaml and its .env live in the repo root.
cd "$(dirname "$0")/../.."

BASE="http://localhost:${PORT:-4321}"
fail=0

# Only `web` is under test. Compose interpolates the whole file, so the
# required vars of `postgres`/`cms` need (dummy) values even when they don't start.
export POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-smoke}"
# Host-side `payload migrate`/`seed:e2e` below need these too (CI has no payload/.env).
export PAYLOAD_SECRET="${PAYLOAD_SECRET:-smoke}" PAYLOAD_SERVER_URL="${PAYLOAD_SERVER_URL:-http://localhost:3001}"
# Never fetch real secrets, even when the developer's .env enables Infisical.
export INFISICAL_ENABLED=false

# The runtime secrets reach web only through .env (env_file): give it dummy ones unless a real .env exists.
made_env=0
if [[ ! -f .env ]]; then
  printf 'IMAGOR_SECRET=smoke\nPAYLOAD_SECRET=%s\nPAYLOAD_SERVER_URL=%s\n' "$PAYLOAD_SECRET" "$PAYLOAD_SERVER_URL" > .env
  made_env=1
fi
# A postgres that already runs (the local dev database) stays up: only what this script started goes down.
pg_was_up=$(docker compose ps -q --status running postgres 2>/dev/null || true)
cleanup() {
  if [[ -n $pg_was_up ]]; then
    docker compose rm -sf web >/dev/null 2>&1 || true
  else
    docker compose down --remove-orphans >/dev/null 2>&1 || true
  fi
  if [[ $made_env -eq 1 ]]; then rm -f .env; fi
}
trap cleanup EXIT

# Pages render from the database: migrate a fresh, dedicated database and fill it with the invented e2e data
# first (needs `pnpm install`). Never the dev database: the seed overwrites words by slug.
export POSTGRES_DB=bs_smoke
docker compose up -d --wait --wait-timeout 60 postgres
docker compose exec -T postgres psql -U "${POSTGRES_USER:-berliner}" -d postgres \
  -c "drop database if exists ${POSTGRES_DB}" -c "create database ${POSTGRES_DB}"
export DATABASE_URL="postgres://${POSTGRES_USER:-berliner}:${POSTGRES_PASSWORD}@127.0.0.1:${POSTGRES_PORT:-5432}/${POSTGRES_DB}"
NODE_ENV=production pnpm --filter payload-app migrate
pnpm --filter payload-app seed:e2e
# For the statement budgets below. This database only, and after the seed: web is its only client from here on.
docker compose exec -T postgres psql -qU "${POSTGRES_USER:-berliner}" -d postgres \
  -c "alter database ${POSTGRES_DB} set log_statement = 'all'"
# --no-deps: web waits for a healthy cms in compose, but only web is under test (seeded above).
docker compose up -d --build --no-deps --wait --wait-timeout 60 web

check() { # name, actual, expected
  if [[ "$2" == "$3" ]]; then echo "ok   $1"; else echo "FAIL $1: got '$2', want '$3'"; fail=1; fi
}
status() { curl -s -o /dev/null -w '%{http_code}' "$BASE$1"; }
header() { curl -s -D - -o /dev/null "$BASE$1" | tr -d '\r' | grep -i "^$2:" | cut -d' ' -f2- || true; }

check "home 200" "$(status /)" 200
check "word page 200" "$(status /wort/aasen)" 200
check "unknown 404" "$(status /gibts-nicht-xyz)" 404
check "unknown word 404" "$(status /wort/gibts-nicht-xyz)" 404
check "sitemap 200" "$(status /sitemap-0.xml)" 200
check "og image 200" "$(status /og/aasen.png)" 200
check "og image type" "$(header /og/aasen.png content-type)" image/png
check "word of the day 200" "$(status /api/word-of-the-day)" 200
check "search index 200" "$(status /api/search/index.json)" 200
# Index and listing pages.
for page in /wort /magazin /themen /changelog /settings /anki /games/berliner-oder-nicht; do
  check "page $page 200" "$(status "$page")" 200
done
check "folder slash 301" "$(status /magazin/)" 301
check "malformed query 200" "$(status '/games/berliner-oder-nicht/share?r=abc.%%%')" 200
check "malformed path 400" "$(status '/wort/%E0%A4%A')" 400
check "double slash 400" "$(curl -s --path-as-is -o /dev/null -w '%{http_code}' "$BASE//")" 400
check "alive after //" "$(status /)" 200
check "sw.js 200" "$(status /sw.js)" 200
check "trailing slash 301" "$(status /wort/aasen/)" 301
check "redirect 301" "$(status /suggest-word)" 301
check "index redirect 301" "$(status /index)" 301
check "index redirect target" "$(header /index location)" /
check "redirect target" "$(header /suggest-word location)" /wort-vorschlagen
check "www 301" "$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: www.berliner-schnauze.wtf' "$BASE/wort/aasen?a=1")" 301
check "www target" "$(curl -s -D - -o /dev/null -H 'Host: www.berliner-schnauze.wtf' "$BASE/wort/aasen?a=1" | tr -d '\r' | grep -i '^location:' | cut -d' ' -f2-)" "https://berliner-schnauze.wtf/wort/aasen?a=1"
check "X-Frame-Options" "$(header /wort/aasen x-frame-options)" DENY
[[ -n "$(header / content-security-policy)" ]] && echo "ok   CSP" || { echo "FAIL CSP missing"; fail=1; }

# sed reads all input: `head -1` would SIGPIPE grep, and pipefail + set -e would exit silently.
asset=$(curl -s "$BASE/" | grep -o '/_astro/[^"]*\.js' | sed -n 1p)
check "_astro immutable" "$(header "$asset" cache-control)" "public, max-age=31536000, immutable"
[[ "$(header /_astro/missing.js cache-control)" != *immutable* ]] && echo "ok   _astro 404 not immutable" || { echo "FAIL _astro 404 is immutable"; fail=1; }
br() { curl -s -D - -o /dev/null -H 'Accept-Encoding: br' "$BASE$1" | tr -d '\r' | grep -i '^content-encoding:' | cut -d' ' -f2- || true; }
check "_astro precompressed br" "$(br "$asset")" br
check "search index precompressed br" "$(br /api/search/index.json)" br
check "page raw (Traefik compresses)" "$(br /)" ""

# Budgets: the measured value plus about 20 %, so a real step backwards fails and noise does not; the latency has its
# target as limit (measurements and how to raise one on purpose: docs/performance-baseline.md).
# A failed measurement must give no number. The minimum catches one that counted nothing.
budget() { # name, actual, maximum, [minimum]
  local min=${4:-0}
  if [[ "$2" =~ ^[0-9]+$ ]] && (($2 >= min && $2 <= $3)); then
    echo "ok   $1: $2 (max $3)"
  else
    echo "FAIL $1: ${2:-no value} (min $min, max $3)"; fail=1
  fi
}
psql_smoke() { docker compose exec -T postgres psql -qAtU "${POSTGRES_USER:-berliner}" -d "$POSTGRES_DB" -c "$1"; }
sql_count() { docker compose logs --no-log-prefix postgres 2>&1 | grep -cE 'LOG:  (statement|execute [^:]*):' || true; }
sql_of() { # paths... → statements they cause
  local before; before=$(sql_count)
  # set -e does not reach into $(...): report a failed request instead of a low count.
  for path in "$@"; do curl -sf -o /dev/null "$BASE$path" || { echo "request failed: $path"; return; }; done
  sleep 1 # the container log lags a little
  echo $(($(sql_count) - before))
}
mapfile -t slugs < <(psql_smoke "select slug from words where _status = 'published' and slug <> 'aasen' order by slug limit 10" | sed 's|^|/wort/|')
check "word pages to measure" "${#slugs[@]}" 10
# The minimum here also proves for the searches below, where 0 is a good value, that the log is counted at all.
budget "SQL statements, 10 word pages" "$(sql_of "${slugs[@]}")" 52 10
budget "SQL statements, 5 searches" "$(sql_of '/wort?q=aas' '/wort?q=bre' '/wort?q=kiez' '/wort?q=mol' '/wort?q=xyz')" 2
# An edit empties every cache: the start page then loads all its data again.
psql_smoke "update cache_stamp set changed_at = now()"
sleep 2.1 # the stamp is read every 2 s
budget "SQL statements, start page after an edit" "$(sql_of /)" 17 5

budget "JS KB, start page" "$(node website/scripts/js-budget.mjs "$BASE/")" 174
budget "JS KB, word page" "$(node website/scripts/js-budget.mjs "$BASE/wort/aasen")" 170

cached_p95() {
  local times="" one
  for _ in $(seq 20); do
    one=$(curl -sf -o /dev/null -w '%{time_total}' "$BASE/") || { echo "request failed"; return; }
    times+="$one"$'\n'
  done
  sort -n <<<"${times%$'\n'}" | awk 'NR == 19 { printf "%d", $1 * 1000 }'
}
budget "cached start page, p95 in ms" "$(cached_p95)" 100
budget "web memory in MB" "$(docker stats --no-stream --format '{{.MemUsage}}' "$(docker compose ps -q web)" | sed -nE 's/^([0-9]+)(\.[0-9]+)?MiB.*/\1/p')" 350

if [[ $fail -ne 0 ]]; then docker compose logs web; exit 1; fi
echo "Docker smoke test passed"
