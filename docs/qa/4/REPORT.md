# QA iteration 4

Build: web image rebuilt (scramble race fix, compact Setup, 3 themes, self-hosted fonts).

## Test results (one file at a time, docker compose run --rm e2e)
| spec | result |
|---|---|
| smoke | 1/1 pass |
| a11y | 3/3 pass (no text < 18px, no targets < 48px, no horizontal scroll) |
| keyboard | 1/1 pass |
| reduced-motion | 1/1 pass |
| layout (now x3 themes) | 12/12 pass |
| flow (incl. new regression: Setup -> immediate scramble -> setup-ready < 90s) | 2/2 pass (regression 8s) |
| screens (-> docs/qa/4) | 3/3 pass |
| themes (new: captures, contrast, font audit) | 6/6 pass |
| compare (new: builds side-by-side images) | 6/6 pass |

The 3s scene-ready workaround is removed; scramble stall race confirmed fixed.

## Automated audits per theme (home, step, finish; both viewports)
- Contrast computed from computed styles for every distinct text node: no pair below 4.5:1 (3:1 for large text) in any theme.
- Fonts: a FontFace with status "loaded" exists for Fredoka/Nunito (candy), Baloo 2/Atkinson Hyperlegible (storybook), Lilita One/Nunito (bold).
- Cube-area tint: candy rgb(255,233,184), storybook rgb(219,232,211), bold rgb(255,240,122).
- All visible text is pt-BR.

## Findings
| # | screen | viewport | theme | problem | owner | severity |
|---|---|---|---|---|---|---|
| 1 | Step 1 | 360x740 | all | Cube, move text, Play and prev/next/repeat fit, but speed row, explanation text and help link are below the fold (page scrolls 288-364px; speed bottom at y=805/809/881). Playwright clicking speed scrolls the page and hides the cube. | frontend (src) | minor (DoD only requires cube + controls; consider moving speed row up or into one row) |
| 2 | Step 1 | 360x740 | bold | Speed buttons wrap: "1,5x" falls onto a second line; large empty gap between controls and speed row in all themes. | frontend | minor |
| 3 | Step 1 mid-move | 360x740 and 1440x900 | all | No move arrow or glow visible in mid-move captures (0.5x, 600ms after play). Cannot confirm the arrow/glow feature renders; may be timing or hidden. | scene owner | minor, needs check |
| 4 | Home/Setup | all | bold, candy | Yellow cube faces on yellow cube-area tint (bold #FFF07A, candy #FFE9B8) have weak separation; only the dark outline keeps them readable. Cube pops well on storybook green tint only for non-green faces; green faces on the green tint (storybook) are low-contrast against background (frame is dark, so still legible). | design/scene | minor |
| 5 | Home | 1440x900 | all | Body/caption text looks small relative to the large layout (still >= 18px by audit); lots of empty space right column. | frontend | minor |
| 6 | Finish | 360x740 | all | Confetti overlaps the "Mostrar simbolos nas cores" toggle and clips at the edges (decorative, non-blocking). | frontend | minor |
| 7 | Storybook | all | storybook | Cube colors are muted (green #5aa55a-ish, yellow desaturated); less distinguishable for beginners, red/orange pair closer. | scene (palette) | minor |

No blocking issues.

## Theme comparison
| | candy | storybook | bold |
|---|---|---|---|
| Palette | cream bg, peach cube tint, yellow/pink buttons, saturated mint/orange cube | pale sage, green tint, teal/peach buttons, muted cube | sky-blue bg, yellow cube tint, pink/yellow buttons, fully saturated cube |
| Outline | thin dark purple, soft offset shadow | thin dark green-brown, soft blur shadow, no hard shadow | thick near-black, hard offset shadows |
| Fonts | Fredoka + Nunito | Baloo 2 + Atkinson Hyperlegible | Lilita One + Nunito |
| Contrast | AA pass | AA pass | AA pass (highest) |
| Cube colors | clear, friendly | muted, hardest to tell apart | most vivid and distinguishable |

Recommendation: **candy** as default. It is the most balanced and child-friendly with good cube colors. Bold has the best cube color separation and clearest button hierarchy but its yellow-on-yellow tint (finding 4) and wrapping controls (2) need tuning; storybook is calm but the muted cube palette hurts a tutorial whose job is color recognition. If the user wants maximum legibility, pick bold and change its cube-area tint to a non-yellow.

## Images
docs/qa/4/*.png (standard screens, 3 viewports); docs/qa/4/variants/<theme>-<home|step|finish>-<360x740|1440x900>.png; comparisons: docs/qa/4/variants/compare-<home|step|finish>-<viewport>.png.
