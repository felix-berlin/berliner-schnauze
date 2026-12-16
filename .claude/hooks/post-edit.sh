#!/usr/bin/env bash
# PostToolUse (Edit|Write): autofix and format the edited file. Remaining lint errors go to
# stderr with exit 2, which is the only way they reach Claude.
input=$(cat)
file=$(jq -r '.tool_input.file_path // ""' <<<"$input")
root=${CLAUDE_PROJECT_DIR:?}
fail=""
run() {
  local out
  out=$("$@" 2>&1) || fail+="$out"$'\n'
}

case "$file" in
  */website/*.ts | */website/*.tsx | */website/*.js | */website/*.mjs | */website/*.cjs)
    run pnpm --dir "$root/website" exec oxlint "$file" --deny-warnings --fix --fix-suggestions
    ;;
  */website/*.vue | */website/*.astro)
    run pnpm --dir "$root/website" exec oxlint "$(dirname "$file")/" --deny-warnings --fix --fix-suggestions
    ;;
  */payload/src/*.ts | */payload/tests/*.ts)
    run pnpm --dir "$root/payload" exec oxlint "$file" --type-aware --deny-warnings --fix
    ;;
esac

case "$file" in
  *.ts | *.tsx | *.js | *.mjs | *.cjs | *.vue) pnpm exec oxfmt "$file" >/dev/null 2>&1 ;;
esac

case "$file" in
  *.scss | *.sass) run pnpm exec stylelint "$file" --fix ;;
esac

# Tell the Stop hook that this turn touched typed website code.
case "$file" in
  */website/*.ts | */website/*.tsx | */website/*.vue | */website/*.astro)
    touch "/tmp/bs-typecheck-$(jq -r '.session_id // "x"' <<<"$input")"
    ;;
esac

if [ -n "$fail" ]; then
  printf '%s' "$fail" | tail -30 >&2
  exit 2
fi
