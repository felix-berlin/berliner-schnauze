#!/usr/bin/env bash
# Read-only browser screenshots of the production site behind its basic-auth gate (sibling of prod-curl.sh, for pages
# that need a real render). The credential (PROD_BASIC_AUTH) lives in Infisical (dev environment, folder /agent) and is
# injected at run time into scripts/prod-browser.mjs; it is never typed, printed or stored. Options, URL allowlist and the
# tracker/third-party block are documented and enforced there.
#
# Usage: scripts/prod-browser.sh [--dark] [--full] [--width N] [--height N] <url-or-/path> <out.png> […]
set -euo pipefail

inf=(infisical)
command -v infisical >/dev/null || inf=(pnpm exec infisical)

cd "$(dirname "$0")/.."
# Like prod-curl.sh, the environment must not reroute the credential through a proxy.
exec "${inf[@]}" run --silent --log-level=error --env=dev --path=/agent -- bash -c '
  unset http_proxy https_proxy HTTP_PROXY HTTPS_PROXY all_proxy ALL_PROXY
  exec node scripts/prod-browser.mjs "$@"
' _ "$@"
