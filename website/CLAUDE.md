# website/ (Astro + Vue)

Loaded when Claude works in `website/`. Repo-wide rules (commands, secrets, git, deployment) are in the root `CLAUDE.md`; the CMS is in `payload/CLAUDE.md`. File-type rules load on their own from `.claude/rules/` (`website-styles.md` for SCSS and Vue files, `website-testing.md` for tests, `website-pwa-build.md` for PWA, fonts and build config, plus the feature notes `website-word-page.md`, `website-bon.md`, `website-vorschlag.md`, `website-search.md`). Paths here (`src/…`, `public/…`, `server/…`, `astro.config.mjs`) are relative to `website/`.

## Commands (run in `website/`)

Single test file: `pnpm vitest run src/tests/unit/path/to/file.test.ts`. Update snapshots: `pnpm vitest:update`. Other scripts: `test:unit:watch`, `test:unit:ui`, `test:ci` (coverage + JUnit), `build:strict` (full type checking).

**E2E (Playwright)**: specs in `src/tests/e2e/`, run against the invented data of `pnpm --filter payload-app seed:e2e` in a throwaway database (the seed refuses a non-local one; never the worktree's real DB). `E2E_SERVER=1` (honoured only with a localhost `PAYLOAD_SERVER_URL`) makes the server deterministic (fixed Wakapi hours, rate limits off). Test words: `docs/test-words.md`; `/wort/abjang` is the full word and the seed keeps exactly 28 words. Playwright commands go through `scripts/with-env.sh`, which re-sources `.env.worktree` (it overrides `DATABASE_URL`). Start dev servers with `NO_DEV_TOOLBAR=1` and never run the full suite against the user's dev server. **Read `docs/claude/website-e2e.md` before running or writing E2E.**

`ttl()` memos (words, posts, home, stats) keep data 60 s to 24 h per process. Seed or CMS edits show late; run `pnpm dev:fresh` (= `dev` with `NO_TTL_CACHE=1`) to load on every request (slow: all ~6000 words per page).

**Cache clearing on CMS changes**: a Payload hook sets the `cache-stamp` global; the web process polls it (`services/cacheStamp.ts`) and empties the page cache and every `ttl`/`ttlBy` memo. A new in-process cache of CMS data must be a `ttl`/`ttlBy` (non-CMS data: `{ external: true }`), otherwise it outlives an edit. HTML pages send `Cache-Control: public, max-age=30` only (`PAGE_CACHE_CONTROL`, `lib/pageCache.ts`). Details: `docs/claude/website-misc.md`.

## Architecture

**Data flow**: Payload (Local API, in the Astro server process) → adapters in `src/services/payload/` (generated Payload types narrowed to `SiteWord` etc.) → on-demand pages and API routes (`api/search/index.json`, sitemap, OG images, word of the day) → Orama in-browser search → Vue components

- **Astro** handles routing and rendering on demand (`src/pages/`). `src/middleware/index.ts` sets `Cache-Control` on every response (`setPageCache` in `utils/cacheHeaders.ts`: browser 30 s, errors never), turns a failing render into a 503, answers 429 over a rate limit and a 404 with a CMS redirect where one exists. Never name a root `src/middleware.ts`: Next.js in `payload/` picks it up. Content is read through `ttl()` memos (`src/services/cache.ts`: stale-while-revalidate; 60 s for content, 1 h to 24 h for the start page stats)
- **Vue 3** islands handle all interactive UI (`src/components/`), flat files for standalone components, subdirs for feature groups. Use **VueUse** (`@vueuse/core`) for browser APIs and Vue utilities before writing custom logic
- **Feature notes** load with their files from `.claude/rules/`: `website-word-page.md` (word page, Jeschichten, word feedback, word pulse), `website-bon.md` (BON game and player code), `website-vorschlag.md` (suggest-word form), `website-search.md` (search, Orama, start page). Read the matching file before changing those areas.
- **Nanostores** manage client state (`src/stores/`) — import directly from individual store files (e.g. `@stores/darkMode.ts`). The `@stores/index` barrel exists only for the dev Nanostores devtools in `pages/_app.ts`; components never import it.
- **Images** — remote images (CMS/Wikimedia/Amazon) go through a custom Astro image service backed by Imagor (`src/lib/imagorImageService.ts`, URL signing in `src/utils/imagor.ts`, HMAC-SHA256; `image.service.entrypoint` in `astro.config.mjs`); local ESM-imported images bypass Imagor. No `sharp` dependency.
- **View Transitions**: `ClientRouter` is enabled globally in `src/components/BaseHead.astro`. The Header uses `transition:persist`; the Footer re-renders on every navigation (new word, page callout). See **Astro scripts + View Transitions** below.
- **Global Vue app setup** in `src/pages/_app.ts` — registers the `vTooltip` directive and (dev only) Nanostores devtools
- **CMS access**: the site reads Payload through the Local API (`getPayloadClient()` in `src/services/payload.ts`, `payload-app` workspace dependency; types come from the `types` export condition). Every site query spreads `siteRead()` (see `payload/CLAUDE.md`, Access and drafts). The production bundle aliases the MCP plugin to `src/lib/payloadMcpStub.ts`.

## Import Aliases

Always use TypeScript path aliases — never relative paths like `../../stores/`:

| Alias            | Maps to                                               |
| ---------------- | ----------------------------------------------------- |
| `@components/*`  | `src/components/`                                     |
| `@stores/*`      | `src/stores/`                                         |
| `@utils/*`       | `src/utils/`                                          |
| `@services/*`    | `src/services/`                                       |
| `@composables/*` | `src/composable/`                                     |
| `@layouts/*`     | `src/layouts/`                                        |
| `@lib/*`         | `src/lib/`                                            |
| `@assets/*`      | `src/assets/`                                         |
| `@styles/*`      | `src/styles/`                                         |
| `@/*`            | `src/`                                                |
| `@sass-butler/*` | `node_modules/@felix_berlin/sass-butler/` (SCSS only) |

## Key Conventions

**Nanostores**: All store exports use `$` prefix (`$isDarkMode`, `$toastNotify`). Use `useStore()` from `@nanostores/vue` in Vue components; use `.get()/.set()` for direct access in Astro/TS. For an async derived value, add `@nanostores/async` and use `computedAsync`; avoid the deprecated `computed() + task()` pattern.

**Vue components**: Composition API only — `<script setup lang="ts">`. Block order: `<template>`, `<script>`, `<style>`. Styles and SCSS: see `.claude/rules/website-styles.md`.

**JS & CSS feature targeting** (policy and browser floor: Browser support policy in the root `CLAUDE.md`): use native JS and CSS features that are [Baseline](https://web.dev/baseline) Widely Available; no polyfills. Newly Available and non-Baseline features only as progressive enhancement with a named fallback; the fallback may be the plain behaviour (e.g. `interpolate-size` in `_accordion.scss`: Chromium slides the height, other browsers just fade). Never let such a feature be required for content or function. Exceptions: `@scope` and Popover are load-bearing, the browser floor covers them (design system spec §8).

**Icons**: all from Lucide (`virtual:icons/lucide/icon-name`). `.astro` files import them statically. A new Vue component loads them with `defineAsyncComponent(() => import("virtual:icons/lucide/icon-name"))`; the word page and BON islands mostly import statically: keep the style of the file you edit, never mix both.

**Analytics**: Track user interactions with `trackEvent(category, action, label)` from `@utils/analytics`. Every event and the Matomo goals are listed in `docs/claude/website-tracking.md`: add a new one there, rename one only together with that table.

**VueUse** ([vueuse.org/functions](https://vueuse.org/functions.html)): check it before writing a browser-API wrapper or Vue utility by hand; grep `@vueuse/core` for the set already in use.

**Accordion**: native `<details>`/`<summary>` wrappers (`@components/accordion`, docs in `docs/accordion.md`). Works without a `client:*` directive; items with the same `name` = only one open. No interactive elements inside `<summary>`.

**Modal system**: Open modals via `open()` from `@stores/modal.ts`; load the component with a dynamic `import()` and pass it through `markRaw`. See `src/lib/vorschlag/open.ts` for reference.

**Composables**: Live in `src/composable/` (note: singular, but alias is `@composables/*`). Only for project-specific logic that VueUse does not cover.

**Content types**: the generated Payload types (`payload-app` exports `payload-types.ts`), narrowed per page in the adapters in `src/services/payload/` (`SiteWord`, `SiteThema`, `SitePage`, `SitePost`). Rich text is typed with `DefaultTypedEditorState` (re-exported by `payload-app/lexical-html`); media URLs are absolute via `mediaUrl()`.

**Astro scripts + View Transitions**: `<script>` in `.astro` files compiles to `<script type="module">` and runs only once — never re-runs after client-side navigation. Wrap any DOM-querying logic in `astro:page-load` so it re-runs on every navigation:

```js
document.addEventListener("astro:page-load", () => {
  // re-initialize observers, querySelectorAll, etc.
});
```

Also guard `ResizeObserver` / `getBoundingClientRect` callbacks against transitional zero-heights: `if (h > 0) { ... }` — View Transition animations can briefly report `height: 0` for persistent elements.

## Words in dev

Words come from the worktree's own database (setup: `docs/worktree-setup.md`); `ttl()` caches them for 60 s per process. Words render per request, so a similarity/anagram computation over all ~6000 words must stay cheap (the soundex index is built once per cache window).

## Environment Variables

Import from `astro:env/client` or `astro:env/server` (schema in `astro.config.mjs`). `DATABASE_URL`/`PAYLOAD_SECRET`/`SMTP_URL`/`SUGGEST_MAIL_TO` are read by Payload via `process.env`, not part of the schema. Injection: see Secrets in the root `CLAUDE.md`.

## Build and performance

New integrations: `astro add <name>`; other packages through `pnpm add`, never by editing `package.json` by hand. Astro APIs change between majors: check them in context7 (`/withastro/docs`) before using one from memory (sessions, actions, content collections, formerly experimental flags).

**Streaming (performance)**: an `await` in a page's frontmatter holds back the whole HTML until it resolves. Slow, independent data goes into its own `.astro` component (the shell streams first, sibling components fetch in parallel) or is passed as an unawaited Promise into the template (it blocks only the markup after it, output stays in document order). Recipe: docs.astro.build/en/recipes/streaming-improve-page-performance.

**Bundle analysis**: `pnpm build:analyze` (in `website/`) writes `.sonda/*.json`; never deploy that `dist/` (it holds `.map` files). Details: `docs/claude/website-misc.md`.

## Dev server for agents

Start it with `pnpm dev` (root or `website/`): it goes through `with-env.sh`, so it gets the dev secrets and this worktree's database and port. Astro detects agents and runs in the background itself; `astro dev status|logs|stop` are fine (health endpoint `/_astro/status`, a lockfile prevents duplicates). Never run bare `astro dev` or `pnpm start` (`astro dev` without `with-env.sh`: no database, wrong port, wrong secrets).

## Design Context

- **Styles**: tokens, cascade layers, `@scope` components and the Stylelint gate are specified in `docs/superpowers/specs/2026-11-13-design-system-design.md`; the rules to follow live in `.claude/rules/website-styles.md`.

Full strategic/visual system in `PRODUCT.md` and `DESIGN.md` at the repo root (managed by the `impeccable` skill); read `DESIGN.md` before any UI work. Voice: cheeky/schnodderig + warm/heimatlich — never generic dictionary-app neutrality. Visual north star: **"The Postcard Rule"** — a dashed-line texture is the one recurring signature. Currywurst orange is the dominant accent; Berlin Red is rare; navy-ink `#2b333b` is structural only; one shadow ("Paper Lift") for every raised surface.

**Light + dark check (mandatory)**: every UI change is verified in the browser in both light and dark mode before it counts as done, and in both a desktop and a mobile width. Switch the mode by emulating `prefers-color-scheme` (Playwright `emulateMedia({ colorScheme })`, DevTools Rendering) with no stored choice (`localStorage` key `darkMode` wins over the system), and take a screenshot of each state. Toggling only the `.dark` class does not switch the tokens: `SetColorMode` writes `color-scheme` inline, and that wins. For hover/selected states also emulate forced colors (DevTools Rendering → Emulate CSS media feature forced-colors) once.
