#!/usr/bin/env bash
# PreToolUse (Edit|Write): block edits to .env files except .env.example.
# The reason goes to stderr, because that is what Claude receives on exit 2.
file=$(jq -r '.tool_input.file_path // ""')
case "$(basename "$file")" in
  .env.example) ;;
  .env | .env.*)
    echo "BLOCKED: do not edit .env files. Use .env.example instead." >&2
    exit 2
    ;;
esac
