# Accordion

Thin Vue wrappers around native `<details>` / `<summary>`. No state, no JS required: rendered without a
`client:*` directive (e.g. from an `.astro` page) the markup works fully static; inside a hydrated
island it behaves the same.

## Components

| Component          | Renders                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `BaseAccordion`    | `<div class="c-accordion">` wrapper + the accordion styles.                                                              |
| `AccordionItem`    | `<details>`. Props: `name` (exclusive group), `open` (initially open).                                                   |
| `AccordionTrigger` | `<summary>`. Prop `level` wraps the label in `h1`–`h6`. Slots `extra` (grey addition after the label), `icon` (chevron). |
| `AccordionContent` | Content panel (everything in `<details>` after the `<summary>`).                                                         |

```ts
import {
  BaseAccordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@components/accordion";
```

## When to use it

A list of collapsible rows with rules between them uses `BaseAccordion`. A single disclosure with its own look
may stay a plain `<details>`.

## Usage

### Only one open at a time

Items with the same `name` form an exclusive group (native `<details name>`):

```html
<BaseAccordion>
  <AccordionItem v-for="(faq, idx) in faqs" :key="faq.q" name="faq" :open="idx === 0">
    <AccordionTrigger :level="3">{{ faq.q }}</AccordionTrigger>
    <AccordionContent>{{ faq.a }}</AccordionContent>
  </AccordionItem>
</BaseAccordion>
```

### Several open at once

Leave out `name`.

### Custom icon

```html
<AccordionTrigger>
  Label
  <template #icon><ChevronDown width="14" height="14" /></template>
</AccordionTrigger>
```

## Rules

- `<summary>` must stay the first child of `AccordionItem`, and it must not contain interactive
  elements (buttons, links). Place such controls next to the `<details>` — see
  `src/components/PwaCacheBucketList.vue` (delete button in a grid column beside the item).
- Everything except the `<summary>` is hidden while closed. Content that must stay visible belongs in
  the trigger.
- No "disabled" state exists natively: render a plain element instead of `AccordionItem` (see the empty
  buckets in `PwaCacheBucketList.vue`).

## Styling

Styles live in `src/styles/components/_accordion.scss`. Open state is `[open]`, not a class. The chevron
rotates and the native `::details-content` slot fades in and out. Browsers with `interpolate-size`
(Chromium) also slide the height; the others just fade — progressive enhancement, no fallback code.
`@starting-style` on the content does **not** work here: closed `<details>` content is hidden via
`content-visibility`, so it never gets a "first style" to transition from.

`c-accordion` is a migrated component (`mx.component`): its parts are `.item`, `.trigger`, `.label`, `.extra`,
`.icon` and `.content`; the label text, `.extra`, `.icon` and `.content` wrap their slots with `data-slot`. A parent restyles it only
through the public properties, set on its own element (they inherit):

| Property                                   | Default                                                                       |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| `--accordion-rule`                         | `1px solid var(--color-border-card)` (above the first item, below every item) |
| `--accordion-rule-start`                   | `--accordion-rule` (line above the first item)                                |
| `--accordion-trigger-gap`                  | `var(--space-2)` (label to icon)                                              |
| `--accordion-trigger-padding-block`        | `var(--space-3)`                                                              |
| `--accordion-trigger-padding-inline`       | `0`                                                                           |
| `--accordion-trigger-min-block-size`       | `auto`                                                                        |
| `--accordion-trigger-radius`               | `0`                                                                           |
| `--accordion-trigger-focus-offset`         | `2px`                                                                         |
| `--accordion-trigger-color`                | `inherit`                                                                     |
| `--accordion-trigger-font-family`          | `inherit`                                                                     |
| `--accordion-trigger-font-weight`          | `inherit`                                                                     |
| `--accordion-trigger-font-size`            | `inherit`                                                                     |
| `--accordion-trigger-line-height`          | `inherit`                                                                     |
| `--accordion-trigger-letter-spacing`       | `inherit`                                                                     |
| `--accordion-trigger-hover-color`          | `--accordion-trigger-color`                                                   |
| `--accordion-trigger-hover-background`     | `transparent`                                                                 |
| `--accordion-trigger-hover-decoration`     | `underline` (dashed)                                                          |
| `--accordion-label-display`                | `block` (`flex` to lay out label and `extra` side by side)                    |
| `--accordion-label-align-items`            | `normal`                                                                      |
| `--accordion-label-gap`                    | `0`                                                                           |
| `--accordion-extra-margin-inline-start`    | `var(--space-2)` (`auto` moves it to the end of a flex label)                 |
| `--accordion-icon-display`                 | `flex` (`none` for no icon)                                                   |
| `--accordion-icon-align-self`              | `auto`                                                                        |
| `--accordion-icon-padding`                 | `0`                                                                           |
| `--accordion-icon-color`                   | `inherit`                                                                     |
| `--accordion-icon-open-rotate`             | `180deg`                                                                      |
| `--accordion-content-duration`             | `var(--duration-base)` (open and close animation)                             |
| `--accordion-content-padding-block-start`  | `0`                                                                           |
| `--accordion-content-padding-block-end`    | `var(--space-3)`                                                              |
| `--accordion-content-padding-inline-start` | `0`                                                                           |
| `--accordion-content-padding-inline-end`   | `0`                                                                           |
| `--accordion-content-font-size`            | `inherit`                                                                     |
| `--accordion-content-line-height`          | `inherit`                                                                     |
| `--accordion-content-text-wrap`            | `wrap`                                                                        |

**Scope boundary:** an element with a `c-` class between `BaseAccordion` and its parts ends the
accordion's style scope there. Never put a `c-` class on `AccordionItem` or `AccordionTrigger`, and never
wrap items in a `c-` element inside `BaseAccordion` (`PwaCacheBucketList.vue` uses one accordion per list
item for this). Likewise a parent cannot style what it puts into an accordion: its own scope ends at
`c-accordion`. Content with its own layout goes into its own component (the suggestion form: `VorschlagMore.vue`,
`VorschlagAbout.vue`; the start page FAQ: `c-faq-plus`, `c-faq-answer`). Global object styles (`.o-changelog`,
`.o-magazin`) are not `@scope`d and keep applying to slot content.
