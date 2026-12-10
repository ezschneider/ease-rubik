# QA iteration 5 (candy only, no symbols toggle)

Screenshots: this folder (home, setup, setup-done, step1-start, step1-mid-move, step5-start, step5-help, step8-done, finish at 360x740, 768x1024, 1440x900; flow-* at 1440x900).

## Spec results (docker compose run --rm e2e npx playwright test e2e/<file>)
- smoke: 1/1 pass
- a11y: 4/4 pass (fonts >= 18px, targets >= 48px, no horizontal scroll at 3 viewports; new AA contrast + Fredoka/Nunito `document.fonts.check`)
- keyboard: 1/1 pass
- reduced-motion: 1/1 pass
- layout: 4/4 pass (step 1 and setup, 360x740 and 1440x900)
- flow: 2/2 pass (full flow + immediate-scramble regression). First run failed: a random scramble can leave a stage with 0 moves (Play disabled, "next stage" already shown); helper `playStepToEnd` fixed to skip the click.
- screens: 3/3 pass. Added a 2 s render wait after the scene is ready (first run captured empty cube canvases).

## Findings
| Screen | Viewport | Problem | Owner | Severity |
|---|---|---|---|---|
| Step (all) | 360x740 | Speed row (0,5x/1x/1,5x) starts at ~y=698 and is clipped at the fold; it does not wrap, but it is not fully in the first viewport (cube, move text, Play and Prev/Next/Repeat all fit). | frontend | minor |
| Step 8 done | 360x740 | "Terminar" fits but pushes the speed row almost fully off-screen. Same cause as above. | frontend | minor |
| Step | 768x1024 | Large empty gap between control buttons and the speed row. | frontend | minor |
| Finish | all | No confetti visible in the captured shots (1.5 s after load); cannot confirm it avoids content. Either it is brief or not rendering in headless. | frontend / visual-qa | minor |
| Step / Home | all | Yellow stickers on the cream (#FFE8B8-ish) cube area are distinguishable only by the dark cubie outline; low colour contrast between sticker and background. Acceptable, outline carries it. | design | minor |
| Setup | 360x740 | "Como segurar o cubo" summary is visually a bare white bar; fine. | - | info |

No blocking issues. Checked: all text pt-BR, no text < 18px, no overlap, cube centered, arrow/glow visible on Step 1 and Step 5 start (mid-move frame at 0,5x shows no arrow while the layer turns).
