---
paths:
  - "website/**/*.scss"
  - "website/**/*.vue"
  - "website/src/styles/**"
---

# Styles: tokens, layers, scope (website/)

Full design and tables: `docs/superpowers/specs/2026-11-13-design-system-design.md`. Visual language: `DESIGN.md`.

## Tiers and token files

- Sources (DTCG): `website/tokens/primitive.tokens.json`, `semantic.light.tokens.json`, `semantic.dark.tokens.json`. The two semantic files have identical paths.
- Generated, never edit: `website/src/styles/tokens/_tokens.generated.scss` (`@layer tokens`; ignored by Stylelint and oxfmt). Name = path joined with `-`: `color.surface.paper` -> `--color-surface-paper`. Themed values are `light-dark()`.
- Tier 1 primitive: raw values (`color.orange.600`, `color.ink.100`-`1000` plus `m` mixes, `color.danger|success|gold`, `space.*`, `font.*`, `radius.*`, `duration.*`, `z.*`). Never used in components.
- Tier 2 semantic: meaning per theme (`color.surface.*`, `color.text.*`, `color.status.*`, `shadow.*`). The only colour tier components may use. Non-colour tokens (space, font, radius, duration, ease, z) are used directly.
- Tier 3 component: custom properties inside a component. Private `--_name`, public `--<component>-name` (a parent may set it).
- `--_` properties may hold raw lengths (one-line comment why: no token within the tolerance below, `clamp()`, one-off width), never a raw colour or primitive; a `--_` may alias a semantic token, or hold a one-off colour only with a colour-inventory disable comment.
- **Tolerance** (mocks are rounded to the scale): font sizes, margins, paddings and gaps up to 2px off a token use the token, headings up to about 10 %; a tie takes the larger step. A larger gap that occurs in three or more places becomes a new token, a single one stays private with its reason. Never rounded: sizes with a function (touch target, icon, image, card, breakpoint), borders and lengths up to 3px.
- Font weights are `--font-weight-regular|semibold|bold|heavy|black` (600 and 800 are Fira only), line heights `--font-leading-tight|snug|compact|normal|relaxed|loose` or `1`.
- Public custom properties (`--<component>-name`, page-level ones) are linted like the property they feed: a raw length or duration needs a token or a `stylelint-disable-next-line declaration-property-value-disallowed-list -- <reason>`.
- Touch targets: `var(--size-tap-target)` (44px); a textlink list gets `data-variant="tap"` (combine: `data-variant="inline tap"`) instead of setting `--textlink-min-block-size`.

## Semantic tokens only

- Colour: only `var(--color-<semantic>)` / `var(--shadow-…)`. No hex, named colour, `rgb()`/`hsl()`/`color-mix()`, no primitive, no name of the old palette (`--orange-600`, `--blue-*` ...; Stylelint bans both).
- Font size, spacing, radius, shadow, z-index, duration, font family: tokens. Value between two steps: nearer step; exactly in the middle: the smaller.
- A colour without a semantic token: stop and report it. No primitive, no invented token, no `--_` property holding a colour.
- No dark-mode code: `light-dark()` tokens follow `color-scheme`. No `dark-mode-class` mixin, no `.dark` selector. Only exceptions: `base/_colors.scss` (root default `color-scheme: light dark`, so the system setting decides without JS; `html.dark` sets `dark`; `SetColorMode` writes the resolved mode inline: the stored choice, else the system setting) and `html[class~="dark"] .c-select { background-blend-mode }` in `base/_inputs.scss`.
- Logical properties only (`inline-size`, `margin-block`, `inset-inline`); no `@media` (viewport queries only via `mx.breakpoint` in `objects`), no `@import`, `@extend`, no Sass variables or `#{}` in declaration values.
- Per-line Stylelint disables need a reason in the same comment. No `!important`. There is no global reduced-motion reset: animations and spatial transitions (`transform`, `translate`, `scale`, `rotate`) go inside `@include butler-mx.feature("motion")`, also the `:active` press scale; colour and opacity transitions stay unguarded.
- A hover, selected or current state drawn only with `box-shadow` or a gradient needs an `outline` fallback in `base/_forced-colors.scss` (forced colors removes both). Scrollbars: `scrollbar-width` stays `auto`; `none` only with a `// scroll alternative: …` comment on the line before. No `px` font sizes (`rem`/`em`).

## Layers

Order, declared inline in `BaseHead.astro` (do not touch): `reset, tokens, vendor, base, objects, components, utilities`.

- Folder decides the layer: `base/` -> base, `objects/`, `layouts/` and `pages/` -> objects, `utilities/` -> utilities, `plugins/` (library CSS) -> vendor, `components/` -> components (via `mx.component`).
- Never write `@layer` for a new style except through `mx.component`; the contract test allows only these layer names.
- Library CSS: load with `meta.load-css` inside a layer block (`@layer vendor { @include meta.load-css(...) }`). A plain `@use` of foreign CSS lands unlayered and beats every layer; the contract test rejects foreign `@use`.
- `.vue` and `.astro` style blocks contain only `@use` (no `scoped`, no rules).

## Components: `mx.component`

One component = one file `src/styles/components/_<name>.scss` = exactly one block; the name matches the file:

```scss
@use "@styles/mixins" as mx;

@include mx.component("section-card") {
  :scope {
    --_bg: var(--color-surface-sheet);
    background: var(--_bg);
    container: section-card / inline-size;
  }
  .title {
    font-size: var(--font-size-xl);
    color: var(--color-text-strong);
  }
  :scope[data-variant="note"] {
    border-inline-start: 3px solid var(--color-border-inner);
  }
}
```

- Root keeps its namespaced class `c-<name>` (`o-` objects, `u-` utilities, `js-` JS hooks, no styling). Write the root only as `:scope`: never the root class, never a top-level `&`.
- Wiring: like every partial: a Vue component loads `@use "@styles/components/<name>";` as the only content of its `<style lang="scss">` block; a global component is `@use`d in `src/styles/app.scss`. Container name = component name.
- Public property: declare it as `--<component>-<name>`, read it on `:scope` with a real default as fallback: `background: var(--button-bg, var(--color-accent-solid));`. Never `revert-layer` as the fallback (it lets lower layers win on the root); for "the browser default" write the initial value (`normal`, `auto`, `none`), or `revert` where the native element differs (`c-button` font size: a `<button>` keeps its control size, an `<a>` inherits). The parent sets it; the component never sets it itself.
- Size variants before knobs: a set of public properties that two or more parents repeat becomes a `data-variant` size on the child (`c-button` `lg` = BON 48px CTA, `xl` = Anki CTA). Public properties stay for genuine one-offs.
- Parts: plain lowercase-hyphen classes or bare elements (`.title`, `button`). No `__element`, `--modifier`, `.is-*`, `.has-*`. Sass nesting below a part is fine.
- Variants: `data-variant` on the root. State: ARIA/native first (`[aria-pressed="true"]`, `:disabled`, `[open]`), else `data-state`.
- Boundary: a component never styles a nested `c-*` component or slotted content. Every element directly wrapping a `<slot>` carries `data-slot`.
- A parent places a child via its own layout (`grid`, `gap`) and adjusts it only through the child's public properties (`--button-bg`), set on its own part (they inherit). No parent rule on a child's class. If that is impossible: report, do not widen the boundary.
- JS and tests never select part classes: JS uses `js-` classes or `data-` attributes; tests use roles and text first, the `c-` root second.
- jsdom ignores `@scope`: assert scoped styles in Playwright only.
- Form controls (`input`, `textarea`): Safari 26.0-26.3 does not apply `@scope` rules to them (fixed in 26.4; MDN browser-compat-data `css/at-rules/scope`). Check them there or keep their base styling in `base/_inputs.scss`.
- Focus ring: one global `:focus-visible` rule (`base/_global.scss`) reads the inherited `--focus-ring-style` (default `solid`) and `--focus-ring-color` (default `--color-text-accent`). Set these instead of re-declaring `outline`; a component may change `outline-offset`.
- Browser floor: Firefox >= 146 (`@scope`); unsupported browsers get the notice generated from browserslist.

## Responsive: container queries vs. `mx.breakpoint`

- In components: the root is the container (`container: <name> / inline-size`), parts use `@container <name> (inline-size >= 30rem)`. A container query cannot style the container itself: a root whose own padding or grid must respond gets an inner wrapper part (`.inner`).
- `@include mx.breakpoint("sm")` (`@use "@styles/mixins" as mx;`, never raw `@media`) only in `objects/` (page shell). Map: `src/styles/variables/_layout.scss`.

## Commands (pnpm only; the token and style-check scripts exist in `website/` only; the root has `pnpm lint`, `pnpm test:unit` and `pnpm typechecking`)

- `pnpm tokens:build` regenerates the token file; `pnpm tokens:check` fails when it is stale (CI runs it).
- `pnpm lint:style:check` = Stylelint without fixing. Never use `pnpm lint` to check: it auto-fixes and modifies files.
- `pnpm test:unit` runs the contract test (`website/src/tests/unit/styles/contract.test.ts`) and the Stylelint fixtures.
- Visual baseline: `website/src/tests/e2e/visual-baseline.spec.ts`, local gate only (ignored in CI), chromium; run command in its header. A snapshot update must name the reason.
- Every changed page: light + dark check at 390px and 1280px.

## Add a token

1. Add the path to `primitive.tokens.json` if a new raw value is needed (`$type` on the group, `$value` on the token).
2. Semantic token: add the same path to both `semantic.light.tokens.json` and `semantic.dark.tokens.json` (aliases `{group.token}`; a path missing in one file fails the build; one path may not exist in both tiers).
3. `pnpm tokens:build`, then commit the JSON files and the generated file together.
