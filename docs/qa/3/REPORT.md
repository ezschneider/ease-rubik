# QA round 3

Shots: docs/qa/3/*-{360x740,768x1024,1440x900}.png (no scrolling down; scrollTo(0,0) only to undo Playwright auto-scroll).

## Flow stall: root cause (c, real src bug, race)
Evidence: fps ~40 under swiftshader (not slow); an immediate click on `setup-scramble` after entering Setup freezes at "Giro 1 de 22" forever
(no errors). Clicking it after ~3 s works (8 moves in 4 s). Pause + resume also unblocks it. Step page is unaffected.
Cause: Setup's play sets position 0 -> 1 (`src/components/playback.ts` `start`) before the R3F canvas has mounted CubeScene.
`TurnController.load(..., firstLoad=true)` (`src/scene/controller.ts` ~L83-92) snaps straight to `target` (1) without animating, so
`onReached` is never called; the reducer (`reached` only advances from a scene report) waits forever.
Fix suggestion (scene-3d): after `load()` in the CubeScene layout effect, if `controller.position === target` call `onPositionReached(position)`
(the reducer ignores it when not playing). Alternative (ui-pages): disable `setup-scramble` until the scene reports ready.
Default speed on a fresh session is 1x. 0,5x only appears because screens.spec clicked it; App-level speed then persists across pages.

## Findings
| # | Screen | Viewport | Problem | Owner | Severity |
|---|---|---|---|---|---|
| 1 | Setup | any (real users too) | Playback stalls after move 1 if Scramble is pressed before canvas is ready (see above) | scene-3d / ui-pages | blocking |
| 2 | Setup (before start) | 360x740 | "Embaralhar" button overflows first viewport by ~4 px (layout.spec fails: 743.9 > 740) | ui-pages | minor |
| 3 | Setup (running/done) | 360x740 | Hold-card + move text push play/prev/next and "Estou pronto" below the fold; cube + controls do not fit one viewport (play button out of view) | ui-pages | blocking vs. DoD "fits first viewport" |
| 4 | Setup done | all | At move 22/22 the main button says "Continuar" (nothing to continue); "Proximo giro" disabled. Suggest "Repetir"/hide | ui-pages | minor |
| 5 | Setup | all | Speed buttons do not use/persist App speed (Setup always starts at 1x) | ui-pages | minor |
| 6 | Step 1/5 | 360x740 | Speed row, hint and "Meu cubo nao ficou igual" are below the fold (acceptable; cube, move text and play/prev/next fit) | - | info |
| 7 | Pause glyph | all | Pause icon renders as a tiny block, visually weaker than the play triangle | ui-pages | minor |

Checked OK: cube visible and centered on all screens; step page text >= 18px (measured at 360); pt-BR only; cartoon style
consistent with DESIGN.md; mid-move shots show only the right layer turning with the pink arrow gone and squash applied;
Finish cube is solved (uniform faces visible); colorblind symbols render; step5 help panel opens. Contrast not re-measured
(a11y.spec passes).
