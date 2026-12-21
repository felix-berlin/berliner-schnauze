---
paths:
  - "renovate.json"
  - "pnpm-workspace.yaml"
  - ".github/workflows/**"
---

# Renovate and dependency age gates

`renovate.json` (validate with `npx --yes --package renovate@latest -- renovate-config-validator renovate.json`; a cached older Renovate misreports options):

- Only **patch** updates of stable (non-0.x) packages automerge. Minor/major stay PRs for review; GitHub Actions and Docker images never automerge (they reach release/prod). `platformAutomerge` is off so Renovate merges itself only on a green branch, not GitHub on enable.
- `minimumReleaseAge` must stay **above pnpm's own gate** (1 day): 2 days for all update types. Renovate proposing a version pnpm rejects breaks `pnpm install` on main (happened with `@iconify-json/lucide@1.2.150`).
- Packages that must move together are grouped (astro, payload + next/react, vue, sentry, test tooling, …). A new dependency family gets a group rule there, not a separate PR stream.
- `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` lists package names (`@felix_berlin/*`, `astro-breadcrumbs`, `astro-matomo`, `js-yaml`) that skip pnpm's age gate: keep it short-lived and remove an entry once it is no longer needed.
- The CI step running `scripts/migration-upgrade-test.sh` sets `pnpm_config_minimum_release_age: 0`: the base ref is installed without the age gate, so a base lockfile with too-young packages cannot fail the upgrade test. The PR's own install keeps the gate.

## Held-back versions (`allowedVersions`)

A version Renovate must not propose gets an `allowedVersions` rule with a `description` that names the reason and the exit condition. Renovate then closes or regenerates the open PR. Re-check each entry when its blocker ships; remove the rule and the line here together.

| Package                 | Held at    | Why                                                                                                                                                              | Remove when                                          |
| ----------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `typescript6` (website) | `<7`       | Vue resolves imported SFC props with the TypeScript 6 JavaScript API.                                                                                            | Vue supports the native TypeScript API               |
| `graphql`               | `<17`      | Payload's peer is `^16.8.1` (PR #1840)                                                                                                                           | Payload accepts graphql 17                           |
| `undici@6`              | `<7`       | pnpm override for `@actions/http-client` (declares `^6`); only the audit fix is wanted (PR #1901)                                                                | the parents ship an undici 7+ range                  |
| `@sentry/astro`         | `<11.24.0` | The Vite client build fails parsing the server module version injection from `@sentry/bundler-plugins` with 11.28 (assumed from 11.24 on, not tested in between) | a Sentry release passes the production website build |
