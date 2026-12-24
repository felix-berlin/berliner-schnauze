# Brief for the reviewers of the repo-wide simplify pass

Repo root: /home/felix/orca/workspaces/berliner-schnauze/simply (pnpm workspace: website = Astro + Vue 3, payload = Payload CMS, shared = zod rules both use).

READ-ONLY. Do not change, create, stage or commit anything in the repo. No servers, no builds, no test runs, no installs, no network, no agents of your own. Other processes run checks in this tree at the same time. The only file you write is your findings file.

Read first: root CLAUDE.md, the CLAUDE.md of your package, every .claude/rules/*.md that matches your area, and docs/superpowers/specs/2026-12-24-repo-simplify-design.md (goals, scope, what counts).

Then read EVERY source file in your area in full (generated files, migrations and data excluded), not just excerpts. Use grep over the whole repo to check callers and existing helpers before you propose anything.

## Four lenses

- reuse: hand-written code where a helper, component, mixin, composable, VueUse function or platform feature already in the repo does the job; the same rule written twice.
- simplify: dead code, unused props/exports/params/classes, redundant or derivable state, needless branches, wrappers with one caller, options nobody passes, copy-paste with small variation, deep nesting, comments that repeat the code.
- efficiency: repeated or N+1 queries, sequential awaits that are independent, work repeated per render/request/keystroke, loading more than needed, missing cleanup, long-lived closures, broad reads.
- altitude: special cases patched on top of shared code instead of fixed in it; logic at the wrong layer (page vs. service, component vs. composable, website vs. shared); a file whose parts are understandable on their own but tangled together.

## What is a finding

Only what is worth a commit: a duplicated rule becomes one, noticeable code goes away, real work at runtime or in CI is saved, or a tangled file becomes parts that stand alone. Behaviour stays the same: rendering, semantics, metadata, API replies, URLs, cookies, storage keys, tracking events, MCP tools, DB schema. NOT findings: taste, renames, file size alone, new features, new dependencies, version updates, design or copy changes, anything a CLAUDE.md, rules file, spec or `shortcut:`/`ponytail:` comment explains as deliberate. Never propose dropping validation, error handling, access rules, accessibility or the only test of a behaviour. No abstraction for a single place; two short similar places are usually fine as they are.

Be honest: a clean area with three findings is a good result. Do not pad. Verify each finding yourself: open the callers, confirm the claim, and say what you could not confirm. Quality over count; a wrong finding costs more than a missed one.

## Output

Write to the file named in your task, in English:

## Files read

(count per folder; name every file you skipped and why)

## Findings

### <nr>-<n> <short title>

- lens: ...
- where: path:line (all places)
- today: what is there now, concretely
- proposal: what exactly to do, naming files, functions and signatures so that someone else can carry it out without asking
- callers: everything that has to change with it, tests included
- lines: estimated delta, e.g. -40
- benefit: high|medium|low risk: high|medium|low
- proof: existing test file(s) or command that shows equal behaviour; if none exists, the test to add first
- confidence: verified | likely (what is unconfirmed)

Order by benefit, then by risk.

## Bugs

(real defects you came across; path:line, input, wrong result, confidence. Do not hunt for them.)

## Deliberate

(up to ten things that look odd but are explained, so that nobody proposes them later)

Your final message: at most 12 lines: number of findings, the five best by id and title with line delta, number of bugs, and gaps in what you read.
