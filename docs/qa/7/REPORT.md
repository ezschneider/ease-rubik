# QA report, iteration 7 (after commits fc41c6f..fa40e0f)

Screenshots: docs/qa/7/ (3 viewports x home, setup, setup-done, step1-start, step1-mid-move, step5-start, step5-help, step8-done, finish).
Suite: all 7 specs pass, run one file at a time against the `web` build. New layout assertions added.

## Audit / critique items

| Item (iteration 6) | Status | Evidence |
|---|---|---|
| Audit P2: focus + title per screen | Resolved | layout.spec "focus moves to the h1 after every screen change" (setup, step, finish) passes |
| Audit P2: details without affordance | Resolved | chevrons visible on "Como segurar o cubo", "Ver o codigo do giro" (setup-360, step1-start-360) |
| Audit P2: canvas without accessible name | Resolved (code per task; not asserted in e2e) | not re-verified by a test |
| Audit P2 / Critique 1 (HIGH): step page does not fit 360x740 | Partially | Goal text, speed, controls now visible, no dead gap. But the "Meu cubo nao ficou igual" button is still half-cut at the bottom edge (y~700-740) on step1/step5/step8 at 360x740, and "Ver o codigo do giro" sits at the very edge. Page still scrolls; a half-cropped element is the exact symptom reported. |
| Audit P2: infinite confetti | Resolved in code (not asserted); not visible in finish shots taken after 1.5s |
| Critique 2 (HIGH): two competing primaries | Resolved | step8-done-360: yellow "Terminar" top row, "Repetir" small secondary; setup-done-360: "Estou pronto" primary; asserted inside viewport at 360x740 |
| Critique 3 (HIGH): finish is not a celebration | Partially | Trophy with sparkles + shadowed title present, finish now clearly differs from Home. Trophy is small (~90px at 1440, ~70px at 360), no confetti visible in the shot, cube is static. Mildly celebratory, not a peak moment. |
| Critique 4 (MEDIUM): wide layouts / 768 gap | Mostly resolved | 768x1024 step1: no gap, everything fits in one viewport. 1440x900 centered at max 1200px, step1 fills height. Home/finish 1440x900 still have large empty cream above/below the cube panel and the cube sits small-ish inside its panel; home title ~70px OK. |
| Critique 5 (MEDIUM): text < 18px, thin identity | Partially | a11y spec: no text < 18px, targets >= 48px, AA contrast pass at all 3 viewports. Still no mascot; home tagline "Pegue seu cubo..." is bold small but >= 18px. |
| Critique 6 (MEDIUM): jargon | Resolved for seen strings | "lado", "codigo do giro", typographic quotes, "Anterior/Proximo" single-line |
| Critique 7 (LOW): setup density | Resolved | setup-done-360 fits with one primary |
| Critique 8 (LOW): 3D readability | Not re-assessed beyond screenshots; slice glow and arrow now clearly visible on step1-mid-move; pink arrow on step5-start slightly near stage top edge but not cropped |

## New findings

1. minor, ui-pages: at 360x740 the "Anterior" label is very tight inside its button (text touches the right border: "Anterior" with the left triangle). Single line, but cramped (step1-start-360, setup-done-360). Reduce padding/gap or font-size slightly.
2. minor, ui-pages: step screens at 360x740 still end with a half-cropped bottom button ("Meu cubo nao ficou igual") and the "Ver o codigo do giro" summary at the edge; either fit or leave clear margin.
3. minor, ui-pages: finish trophy small and confetti not visible shortly after arrival; consider larger trophy and confirm confetti is actually rendered (screens taken 1.5s after arrival).
4. minor, ui-pages: step5-help-360 shot (taken at scrollTop 0) does not show the opened help panel; it is below the fold, so the user gets no visible feedback after tapping "Meu cubo nao ficou igual" on a phone unless the panel scrolls into view. Suggest scrollIntoView on open.
5. minor, ui-pages: home/finish 1440x900 leave big empty bands above/below; acceptable but plain.

## Suite changes
- e2e/helpers.ts: QA_DIR -> docs/qa/7.
- e2e/layout.spec.ts: added tests for step 8 end and setup done at 360x740 (primary button in viewport, control-prev/next single-line: content height < 2 line-heights) and focus-on-h1 after screen changes (setup, step, finish). No existing assertion weakened; no existing test was stale.
