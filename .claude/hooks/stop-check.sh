#!/usr/bin/env bash
# Stop: if this turn edited typed website code, run vue-tsc before Claude may finish.
# A failure sends Claude back to fix it. Blocks at most once per stop (stop_hook_active).
# Not covered: .astro files (needs `astro check`, too slow for every turn).
input=$(cat)
marker="/tmp/bs-typecheck-$(jq -r '.session_id // "x"' <<<"$input")"
[ -f "$marker" ] || exit 0
rm -f "$marker"
[ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ] && exit 0

out=$(pnpm --dir "${CLAUDE_PROJECT_DIR:?}/website" exec vue-tsc --noEmit 2>&1) || {
  printf 'vue-tsc failed:\n%s\n' "$out" | tail -40 >&2
  exit 2
}
