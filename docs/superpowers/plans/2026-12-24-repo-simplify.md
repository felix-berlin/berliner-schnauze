# Repo Simplify Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Review the whole repo by the standards of `/simplify` and land every worthwhile finding in three PRs by 2026-12-31, without changing behaviour.

**Architecture:** Eleven read-only reviewers each own a fixed set of files and write findings to a file. The coordinator verifies each finding against the code and records the decision in `docs/audit-2026-12-24.md`. Accepted findings become tasks 4 to 6 (one PR each), carried out by implementers with disjoint file sets.

**Tech Stack:** pnpm workspace, Astro, Vue 3, Payload 3, zod, SCSS, Vitest, Playwright, oxlint, oxfmt, Stylelint.

**Spec:** `docs/superpowers/specs/2026-12-24-repo-simplify-design.md`

## Global Constraints

- Same rendering, semantics, metadata, API responses, URLs, cookies, storage keys, Matomo events, MCP tools and database schema. Class names and neutral wrappers may change; `js-` classes and `data-` attributes used by scripts or tracking may not.
- Out of scope: existing migrations, `payload-types.ts`, `_tokens.generated.scss`, the lockfile, `data/`, `docs/design/`, old specs and plans, the komodo repo. In the Berliner Bär only provably unused parts go.
- No new features, dependencies, version updates, design or copy changes.
- Bugs and the three schema clean-ups are reported, never applied without Felix naming them.
- Never drop validation, error handling, access rules, accessibility or the only test of a behaviour.
- No abstraction that serves a single place. File size alone is no reason to split.
- A test's content never changes in the same commit as the code it covers; import paths and names may.
- Code, comments, tests and commits in English. UI copy stays as it is.
- One commit per finding or coherent group. Stage files by name. Claude never merges.

## Review Focus

- A stored value written by the old code (localStorage, cookie) is read by the new code: it still parses.
- An API route gets an invalid or oversized body: same status and same message as before.
- JavaScript is off or an island has not hydrated: the server HTML still holds the same content.
- Dark mode, forced colours and reduced motion after a style merge: same rendering as before.
- A CMS edit after a cache change: the page still updates through the cache stamp.

Each task in 4 to 6 that touches one of these names the existing test that pins it, or adds one in a commit before the refactor.

---

### Task 1: Base and baseline

**Files:** none changed.

- [ ] **Step 1:** Fetch `claude/zod-shared-validation`; merge new commits if there are any.
- [ ] **Step 2:** `pnpm install --frozen-lockfile`. Expected: exit 0, `bs-shared` linked in `website` and `payload`.
- [ ] **Step 3:** Run the full check list below and save each result. Expected: all pass; every failure is recorded as known before the first change.
- [ ] **Step 4:** Record lines per area and coverage per package as the "before" numbers.

**Check list** (named "the checks" from here on): in `website/` `pnpm lint:js:check`, `pnpm lint:style:check`, `pnpm tokens:check`; `pnpm --filter payload-app lint:check`; `pnpm --filter bs-shared lint:check`; `pnpm format:check`; `pnpm typechecking`; `pnpm test:unit`; `scripts/with-env.sh pnpm cms:test`; `pnpm build:local`; the E2E specs of the touched pages.

### Task 2: Review

**Files:** Create (scratchpad only): `findings/<nr>.md`, one per reviewer.

**Interfaces:** Produces one block per finding with: `id` (`<nr>-<n>`), `lens` (reuse, simplify, efficiency, altitude), `where` (`file:line`), `today`, `proposal`, `callers`, `lines` (estimated delta), `benefit` and `risk` (high, medium, low), `proof` (test or command that shows equal behaviour). Bugs go under a separate heading `Bugs`.

- [ ] **Step 1:** Start the eleven reviewers with the areas of the spec, section "Prüfen".
- [ ] **Step 2:** Check that every reviewer lists the files it read, and that together they cover the scope. A gap gets a follow-up reviewer.

### Task 3: Decide

**Files:** Create `docs/audit-2026-12-24.md` (structure of `docs/audit-2026-11-13.md`). Modify this plan: tasks 4 to 6 get their finding ids and file sets.

- [ ] **Step 1:** Verify every finding at its location. Drop what is wrong, deliberate (documented or in a `shortcut:` comment) or a matter of taste. Merge duplicates.
- [ ] **Step 2:** Write the audit: accepted findings with their PR, rejected ones with one line why, bugs, the three schema entries.
- [ ] **Step 3:** Group the accepted findings into units with disjoint file sets; cross-package ones come first.
- [ ] **Step 4:** Format, commit as `docs: record the findings of the simplify pass`.

### Task 4: PR 1, foundation

**Files:** `shared/`, `payload/`, website logic (`lib`, `utils`, `services`, `stores`, `composable`, `directives`, `middleware`, `plugins`, `data`, `types`, `pages/api`, `server`), their tests, cross-package findings. Branch `felix-berlin/simply`, base `claude/zod-shared-validation`.

- [ ] **Step 1:** Per unit: run its tests (pass), apply the finding, run them again unchanged (pass), commit.
- [ ] **Step 2:** `pnpm --filter payload-app generate:types`. Expected: no diff.
- [ ] **Step 3:** Run `/simplify` and a code review over the PR's diff; fix what holds up.
- [ ] **Step 4:** Run the checks. Expected: as in the baseline or better; coverage of changed files not lower.
- [ ] **Step 5:** Push, open the PR with the before and after numbers, watch CI until green. Ready to merge by 28.12.

### Task 5: PR 2, surface

**Files:** `website/src/components`, `pages` (without `api`), `layouts`, `styles`, `tokens`, their tests. Branch on top of task 4.

- [ ] **Step 1:** Create the visual baseline from the branch point with `visual-baseline.spec.ts` against a throwaway E2E database, plus single shots of the areas it masks.
- [ ] **Step 2:** Per unit as in task 4 step 1.
- [ ] **Step 3:** Compare against the baseline. Expected: no difference.
- [ ] **Step 4:** Review, checks, push and PR as in task 4. Ready by 30.12.

### Task 6: PR 3, tests and tooling

**Files:** shared test helpers and setup, consolidated tests, E2E, `scripts/`, `website/scripts`, `.github/`, root and package config. Branch on top of task 5.

- [ ] **Step 1:** Per unit as in task 4 step 1. A removed test names the test that covers the same case in the commit body.
- [ ] **Step 2:** Compare coverage per package with the baseline. Expected: not lower.
- [ ] **Step 3:** Review, checks, push and PR as in task 4. Ready by 30.12.

### Task 7: Close

- [ ] **Step 1:** After each merge by Felix: retarget the next PR to `main`, merge `main` in, push (retargeting alone starts no workflow).
- [ ] **Step 2:** Mark every finding in the audit as done with its commit, or as open.
- [ ] **Step 3:** Report: numbers before and after, open findings, bugs, schema entries, what was not checked.
