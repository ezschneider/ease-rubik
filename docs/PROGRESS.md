# Progress log

## Decisions
- Host has no Node; all tooling runs in Docker containers.
- Main session orchestrates; implementation delegated to `.claude/agents/*`.

## Iteration 0 — Foundation
- Created agent definitions, folder structure, .gitignore.
- Next: devops scaffold (Vite/React/TS, Docker, Compose), then cube-engine.

## Iteration 0 result — scaffold (green)
- Vite 8 + React 19 + TS 5.9 strict, R3F 9 / drei 10 / three 0.187 / cubing 0.66; Vitest 5; Playwright 1.65.
- `docker compose run --build --rm test`, `e2e`, and `web` on :8080 all pass.
- Decision: always use `--build` with `docker compose run` (images are not rebuilt automatically).
- Decision: impeccable skill got Snyk/Socket warnings; we only use its reference guidance, never its live/browser scripts. Duplicate `agent/` dir is gitignored.
- Next: cube-engine (solver + 500-scramble tests), docs README in parallel.

## Iteration 1 — cube engine (green)
- 63 tests pass incl. 600 seeded scrambles; every stage invariant verified; sticker/move tables checked against cubing KPuzzle.
- Decision: solved orientation is U=yellow, D=white, F=green, B=blue, R=orange, L=red (solver needs white cross on D with no whole-cube rotations). Renderers read colors only via getFaceColors.
- Decision: own synchronous move tables (cubing's 3x3 def is async), verified against cubing.
- Avg moves/stage: daisy 5.5, white-cross 5.9, white-corners 47.9, second-layer 32, yellow-cross 8.8, yellow-edges 8.7, corners-position 11.9, corners-orient 35.6 (~156 total).
- Next: scene-3d + ui-pages in parallel against the contract in src/scene/types.ts.

## Iteration 2 — scene + UI integrated (unit-green, not yet visually verified)
- Real R3F cartoon cube (toon gradient, outlines, turn animation, arrows, color-blind symbols, 3 themes) and full pt-BR flow (Home/Setup/8 steps/Finish). 105 tests pass.
- Decision: CubeCanvas defaults its theme to <html data-theme> (integration fix); ?theme=candy|storybook|bold switches presets.
- Open: nothing verified in a browser yet; touchAction:none on canvas may block page scroll on phones.
- Next: visual-qa writes e2e + screenshots, reviews.

## Iteration 2 QA (partial, manual review of docs/qa/2)
- Cube renders in a browser (swiftshader WebGL ok), toon outlines, layer glow, pink arrow all work; Home looks clean at 360 and 1440.
- a11y e2e passes: fonts >= 18px, touch targets >= 48px, no horizontal scroll at 3 viewports. Reduced-motion e2e passes.
- BLOCKING: Step screen never shows cube + controls together (page scrolls). Default speed 0.5x is too slow. Delegated to ui-pages (layout rewrite: flex column on phone, 2 columns on wide).
- Open: full-flow e2e is very slow (first run >300s timeout); the agent's final run was still in progress; screens spec for Finish/step8 not yet re-run.

## Iteration 3-4 — layout fixes, race fix, theme variants (all e2e green)
- Root cause of Setup stall: scene snapped to target on first load without reporting; fixed in CubeScene/controller (load returns snappedToTarget -> onPositionReached). Regression e2e added.
- Step/Setup fit one viewport at 360x740 in all 3 themes (layout.spec). Full flow Home->8 steps->Finish passes (~1.3 min). a11y, keyboard, reduced-motion pass. Contrast >= 4.5:1 computed in all themes.
- Self-hosted fonts via @fontsource (no CDN). Themes: candy (Fredoka+Nunito), storybook (Baloo 2+Atkinson), bold (Lilita One+Nunito).
- Known minor: bold "1,5x" wraps at 360; yellow cube on yellow tint (candy/bold); next-move arrow not seen in 0.5x capture timing (seen earlier in docs/qa/2); confetti overlaps toggle on Finish 360.
- CHECKPOINT: waiting for user's visual direction pick (docs/qa/4/variants/compare-*.png).
- Note: node_modules/ was accidentally created on the host by a npm run (gitignored); user should delete it.

## GitHub Pages
- Added `.github/workflows/pages.yml` (build with VITE_BASE=/<repo>/, deploy via actions/deploy-pages) and configurable `base` in vite.config.ts.
- Fixed a lint error in e2e/themes.spec.ts (prefer-const) that would have failed CI.
- Requires repo Settings -> Pages -> Source: "GitHub Actions".

## Iteration 5 — candy only, color-blind toggle removed (user decision)
- Removed storybook/bold themes, ?theme= switching, unused fonts, and the "Mostrar símbolos nas cores" toggle plus scene symbol code. Cube yellow slightly deeper, outline thicker for separation from the tint.
- Confetti kept behind content; speed buttons no longer wrap at 360.
- e2e cleaned (themes/compare specs removed); all specs pass; screenshots in docs/qa/5.
- Known minor: speed row sits at the fold at 360x740 (cube, move text, play and prev/next all fit); gap above speed row at 768x1024; confetti not captured in headless shots.
- Note: removing the color-blind toggle drops an accessibility item from the original brief by the user's explicit request.

## Iteration 6 — impeccable audit + critique, fixes (LOCAL commits, not pushed)
- Audit: 17/20, no P0/P1 (docs/qa/6/audit.md). Critique: 6.5/10, 3 high items (docs/qa/6/critique.md). Both done manually from the skill's reference files (the skill is not registered in this session; detector/scripts not run).
- 5 fix commits (a11y, step layout + single primary action, finish celebration, wide layouts, pt-BR copy). e2e extended; all specs pass (docs/qa/7/REPORT.md).
- Open minor: "Meu cubo não ficou igual" half-cut at 360x740; help panel opens below the fold with no scroll-into-view; "Anterior" label tight; trophy small, confetti not seen in captures; Home/Finish sparse at 1440x900; scene items (slice halo, white stickers vs cream, step-5 arrow crop, lazy-load three.js).
