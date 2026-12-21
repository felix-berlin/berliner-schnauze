#!/usr/bin/env bash
# Stop: if this turn edited typed website code, run the website type check.
# A failure sends Claude back to fix it. Blocks at most once per stop (stop_hook_active).
input=$(cat)
marker="/tmp/bs-typecheck-$(jq -r '.session_id // "x"' <<<"$input")"
[ -f "$marker" ] || exit 0
rm -f "$marker"
[ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ] && exit 0

out=$(pnpm --dir "${CLAUDE_PROJECT_DIR:?}/website" run typechecking 2>&1) || {
  printf 'Website type check failed:\n%s\n' "$out" | tail -40 >&2
  exit 2
}
