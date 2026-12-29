# Magazin images: style and Codex prompt

Status 2026-12-14: style chosen by the owner after six rejected directions; images are candidates made in Codex
(GPT image generation; Claude cannot generate images). Nothing is wired into the site yet. Input for the later
design step (Claude Design).

## Decision

**Historical pen-and-ink print, objects and places only, no people.** It matches what the site already is: Fraktur
headings ("Berliner"), dashed hand-stamped borders, dot-grid paper, Currywurst orange on cream and navy-ink, and the
footer bear (ink line drawing with red accents, `BerlinerBaer.vue`). The cartoon styles looked like a different
product next to it.

- No faces and no caricature. The first magazine article covers French, Yiddish and Rotwelsch loanwords; depicting
  people (or exaggerated noses) there risks stereotypes. Objects and places carry the story.
- Image titles are not drawn: no text in the pictures (AI text is garbled). Headlines stay real text on the page.

## Facts about the site that the images must fit

- Card: `.c-magazin-overview__image`, 320x200 (8:5), `border-radius: 4px`, inside a dashed card
  (`website/src/styles/components/_magazin-overview.scss`).
- Article head: `.c-magazin-article__image--featured`, 800x420 (about 1.9:1), full width, 4px radius, Paper Lift shadow,
  placed after the affiliate note (`website/src/pages/magazin/[postSlug].astro`). `featuredImage` is optional
  (`payload/src/collections/Posts.ts`); pages without one render fine.
- Generate 1600x840 (about 1.9:1). The 8:5 card crop cuts only the sides (about 140 px each), never top or bottom.
- Paper colour: `--color-surface-hero` = `#fef9f3` (light mode). The page itself is almost white with a dot grid.
  Do **not** use `#e3e3d2` as a background: it is the dark-mode *text* colour and gives a grey-green box.
- Dark mode: a light picture becomes a bright print on a navy page. In a local preview this read as a deliberate
  "print", which fits the postcard idea; it is not a defect, but check it in the real layout.
- Palette (DESIGN.md): ink `#2b333b` (structural only), Currywurst orange `#cf5736` (ramp `#fcead7`, `#f0ac85`,
  `#b23b27`), Berlin red `#cf3018` rare, gold `#e1b125` sparingly.

## Prompt

Copy the block, replace `<MOTIV>`, attach nothing: the text is the complete style definition. The reference is a public
link to a published magazine image, because a prompt that names an attachment makes the generator stop and ask for it.
For several images in one run, list them under the subject heading, each with its own file name.

Based on the prompt of the accepted results (2026-12-14, "Results" below). Changed since and not yet judged on results:
the reference link, subject size, margins, the loose edge and the gold mustard.

```
Editorial illustration for the Berlin dialect magazine "Berliner Schnauze".
Original artwork.

REFERENCE (optional)
https://cms.berliner-schnauze.wtf/api/media/file/zille-hinterhoffenster.png
If you can open it, match its line weight, palette and grain, NOT its subject.
Where it differs from the text below, the text wins.
If you cannot, do not ask for it: the text below is the complete style
definition, go ahead and create the image.

FORMAT
1600x840 px, landscape. Subject slightly off-centre, fills about 75-80% of the
canvas width (a tall object such as a column may fill the full height inside
the margins). Nothing important within 140 px of the left or right edge and at
least 80 px of clear margin at the top and bottom edge: finials, steam, shadows
and ground hatching included.
No text, letters, numbers, logos or readable signs. Signs, posters and
labels are blank shapes.

BACKGROUND
Solid flat paper colour exactly #fef9f3 across the whole canvas.
No tint, no gradient, no vignette, no paper texture on the background.

STYLE (historical pen-and-ink print, like an old Berlin newspaper or lexicon plate)
- Confident pen-and-ink line work in ink #2b333b: slightly irregular, varying
  line weight, thick enough to read at 320 px wide (no hairlines).
- Light cross-hatching only for shadows, max 15% of the subject.
- Colour only as flat orange blocks under the lines, printed 2-3 px off
  register, with uneven coverage and small unprinted gaps.
- Two spot colours only: ink #2b333b and Currywurst orange #cf5736, plus
  lighter tints of orange (#f0ac85, #fcead7). Deep orange #b23b27 for tiny
  accents. Berlin red #cf3018 as a single small accent, max 3%. Mustard is
  gold #e1b125, not red; no other use of gold.
- No brown, copper or sepia tones. No gradients, no glow, no 3D, no
  photorealism, no glossy AI look, no cartoon or comic style, no vector-icon look.
- NO people, NO faces, NO caricature: the picture shows objects and places only.

PRINT PROCESS (where the imperfection comes from)
Drawn with a nib pen, the orange block printed separately and slightly out
of register. Uneven ink density, small gaps in the lines, dust specks.
Nothing perfectly straight, nothing perfectly symmetrical.

COMPOSITION
One clear main subject, simple background, at most one or two small
supporting elements. Not everything resolved: leave some areas rough.
The drawing ends in a loose, irregular edge that fades out: no vignette, no
straight cut lines.
Balance ~65% paper, 20% orange, 15% ink.

SUBJECT OF THIS IMAGE
<MOTIV>
```

Motifs used (one per run):

1. A Berlin Litfaßsäule with three layers of old posters peeling off, each layer in a different orange tint, all
   posters blank, two or three blank speech-bubble outlines between the layers (the layers stand for the layers of
   languages in Berlinerisch).
2. A small old Berlin corner pub ("Budike", from French *boutique*): narrow facade, blank hanging sign, gas-style
   street lamp, two bay windows with curtains, a step. No people.
3. Still life: a Berlin Bulette (from French *boulette*) on a plain plate with mustard and a fork, lexicon-plate style.

## Results (2026-12-14)

All three read as one series (same line language, palette, paper) and "grown-up and editorial", far closer to the site
than the earlier cartoon candidates. Observed from the images, not measured:

- Litfaßsäule is a narrow subject (about 34% of the width) and its finial sits about 20 px from the top edge, the
  shadow about 40 px from the bottom: the 80 px margin was not kept.
- Budike ends in a vignette with a hard vertical cut on the right and a scribbled top edge: looks slightly artificial.
- Bulette: mustard was asked for, the result is a red-orange dollop that reads as ketchup. Dark crust pushes the ink share up.
- The generator said it never received the footer bear that the prompt named as an attachment, so the line quality came
  from the text alone. The bear is an inline SVG, not a file, so the prompt no longer asks for it.
- Local preview (mirror of the live CSS, images inserted by hand): cards and article head work in light and dark.

## How to judge a result

- Paper `#fef9f3`, flat, no texture or tint; no text or pseudo-text anywhere; no faces or people.
- Ink blue-grey `#2b333b`, never brown or black; orange only from the ramp; no glow or gradients.
- Margins (top/bottom 80 px, sides 140 px) and subject size; readable at 320 px wide.
- Logic of objects (a fridge in a courtyard, doors that lead nowhere), tiny decoration without purpose, symmetry,
  uniform line weight: the typical AI tells.
- Series: same line weight, grain and ink behaviour across motifs.

## Why not the other styles (all tried with the same soup-vendor motif)

| Style | Why rejected |
| --- | --- |
| Riso / screen print (flat shapes, grain) | Cartoon figures; drifted between images; subject small on a card |
| Pen-and-ink caricature (first try) | Detail turns to noise at 320 px; copper/brown drift; red nose and moustache read as a drunk cliché |
| Cut-paper collage | Too much ink; face resembled a famous game plumber; childish |
| Linocut | Most series-stable of the cartoon styles, but still a comic look next to Fraktur and dashed borders |
| Stencil street art | Glow gradients, brown ink, orange everywhere, drifted toward digital painting |
| Mid-century geometric | Clean but generic and stock-like; artefacts |

Common failure of all of them: they said "cheerful Berlin cartoon" while the site says "printed ephemera".

## Techniques against the AI look (from web guides, mostly for photos; rules of thumb)

- Describe where the imperfection comes from (nib pen, hand-pressed block), not "rough"/"handmade" repeated.
- No quality words ("highly detailed", "4k", "masterpiece").
- Slightly off-centre, one deliberately empty area, nothing fully resolved.
- Same reference link and same prompt for every picture; review the same list of tells every time.
- Optional after export: one shared fine grain layer at low opacity so the series looks like one print run.

## Open points (owner)

- **AI disclosure:** whether and how generated images are labelled is the owner's call; not researched here.
- **Rights and storage:** the candidate PNGs live only in the git-ignored `.orca/drops/`; decide where approved
  images are kept (Payload media) before publishing.
- **Dark mode:** the cream print on navy; confirm in the real layout.
