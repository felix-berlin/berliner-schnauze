#!/usr/bin/env bash
# Read-only request to the DWDS corpus search (/r/) or API (/api/) with the DWDS API key. The key (DWDS_API_KEY) lives in
# the Infisical project "Agent Tools" (env dev, root folder; never prod locally) and is injected at run time: never typed, printed or stored.
# Allowlist: exactly one https URL on www.dwds.de below /r/ or /api/, only the options below, so the key cannot go to
# another host, into a file or onto stdout. No redirects are followed.
#
# Usage: scripts/dwds-curl.sh [-i] [-s] [-S] 'https://www.dwds.de/r/?q=Molle&corpus=regional&format=kwic&limit=100'
set -euo pipefail

PROJECT_ID="077331bf-1093-431d-afff-120d93d77f9e" # Infisical project "Agent Tools" (not a secret)
DOMAIN="https://infisical.kasimir.dev"
INFISICAL="$HOME/.local/share/seo-env/infisical"

flags=()
url=""
while [ $# -gt 0 ]; do
  arg="$1"; shift
  [[ "$arg" =~ ^-[isS]+$ ]] && { flags+=("$arg"); continue; }
  case "$arg" in
    -*) echo "dwds-curl.sh: option $arg is not allowed" >&2; exit 1 ;;
    *) [ -z "$url" ] || { echo "dwds-curl.sh: exactly one URL" >&2; exit 1; }; url="$arg" ;;
  esac
done
[[ "$url" =~ ^https://www\.dwds\.de/(r|api)/[^[:space:]]*$ ]] \
  || { echo "dwds-curl.sh: the URL must be https://www.dwds.de/r/… or /api/…" >&2; exit 1; }
[ -x "$INFISICAL" ] || { echo "dwds-curl.sh: Infisical CLI not found at $INFISICAL" >&2; exit 1; }

# -q: ignore ~/.curlrc. The header goes to curl on stdin (-K -), never on its command line where `ps` would show it.
# --fail-with-body: a 401 (expired key) exits non-zero instead of passing as content.
cd "$HOME"
exec "$INFISICAL" --silent run --domain="$DOMAIN" --projectId="$PROJECT_ID" --env=dev --path=/ -- bash -c '
  set -u
  url="$1"; shift
  : "${DWDS_API_KEY:?missing in Infisical Agent Tools, env dev, root folder}"
  unset http_proxy https_proxy HTTPS_PROXY all_proxy ALL_PROXY CURL_CA_BUNDLE SSL_CERT_FILE SSL_CERT_DIR CURL_HOME
  printf "header = \"Authorization: Bearer %s\"\n" "$DWDS_API_KEY" | exec curl -q -K - -sS --noproxy "*" --fail-with-body --proto =https --max-redirs 0 "$@" -- "$url"
' _ "$url" "${flags[@]}"
