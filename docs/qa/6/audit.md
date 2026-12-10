# Audit (impeccable audit method) - ease-rubik, iteration 6

Method: manual code-level audit of `src/styles.css`, pages, components, scene, `DESIGN.md`, `index.html`, plus review of docs/qa/5 screenshots (home, setup, step1-start, step1-mid-move, step8-done, finish at 360x740; step1-start at 1440x900). The bundled detector script was NOT run (instructed not to execute skill scripts); no rendered contrast measurement or real touch gesture test was done. Contrast values below are computed from the tokens.

Informational note: the color-blind symbols toggle and alternate themes were deliberately removed by the user. Sticker colors are now the only identity cue for cube faces; `DESIGN.md` (Accessibility section and Status section) still describes the toggle and the "variants checkpoint" and is stale. Not counted as a finding beyond this note (doc fix is owned by whoever owns DESIGN.md).

## Audit Health Score

| # | Dimension | Score | Key finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 3 | No focus management or document title change between screens; canvas has no accessible name |
| 2 | Performance | 3 | three.js shipped eagerly; confetti loops forever |
| 3 | Theming | 4 | Tokens used consistently; only confetti/palette hex literals |
| 4 | Responsive | 3 | Step page at 360x740 needs scroll; speed and goal text below the fold |
| 5 | Implementation Integrity | 4 | Coherent, product-specific cartoon system |
| **Total** | | **17/20** | **Good** |

## Implementation Integrity Verdict
PASS. One token block in `src/styles.css:2-17`, one offset-shadow/thick-outline language (`--shadow`, `--outline-width`) shared by cards, buttons and the 3D outline (`src/scene/palette.ts`). Matches DESIGN.md (rounded display + Nunito, >=18px body, 48px targets, one primary button per screen). Nothing generic-SaaS. False positive avoided: `.confetti` `z-index:-1` looks risky but renders behind content intentionally.

## Executive Summary
- Score 17/20 (Good).
- Issues: P0 0 / P1 0 / P2 5 / P3 3.
- **No high-severity (P0/P1) findings.** Definition of Done condition is met.
- Top items: (1) no focus/title management on screen change, (2) summaries (`details`) have no visible open/close affordance, (3) canvas without accessible name, (4) step page on 360x740 pushes goal text and speed below the fold, (5) infinite confetti.

## Detailed Findings

### P2 (minor, fix next pass)

**[P2] No focus or title management when the screen changes** (owner: ui-pages)
- Location: `src/App.tsx:59-97` (screen swapped by state), `index.html:6` (`<title>ease-rubik` static).
- Category: Accessibility. Impact: keyboard and screen-reader users (seniors using assistive tech) land on a vanished button after "Começar"/"Próximo passo" with focus reset to body and no announcement of the new screen; the tab title never reflects the step. WCAG 2.4.3 Focus Order, 2.4.2 Page Titled (advisory).
- Fix: on screen/stage change focus the new `<h1>` (`tabIndex={-1}` + ref in effect) and set `document.title` to "<step title> - ease-rubik" (pt-BR strings via `src/i18n/pt-BR.ts`).
- Command: `$impeccable harden`.

**[P2] `details`/`summary` toggles have no visible affordance** (owner: ui-pages)
- Location: `src/styles.css:192-198` and `397-403` (`display:flex` on `summary` removes the native marker). Evidence: docs/qa/5/setup-360x740.png ("Como segurar o cubo" looks like a static card) and step1-start-1440x900.png ("Ver notação" looks like plain text).
- Category: Accessibility / usability. Impact: beginners and seniors will not discover the help; WCAG 1.3.1/3.3.2-style discoverability, "zero jargon, never blame" tone is undermined by hidden hints.
- Fix: add a chevron/plus glyph via `summary::after` (rotate on `[open]`; no animation under reduced motion) and give `.notation summary` the same bordered look as `.btn-small` or underline like `.link`.
- Command: `$impeccable polish`.

**[P2] 3D canvas has no accessible name or description** (owner: scene-3d, with ui-pages for text)
- Location: `src/scene/CubeCanvas.tsx:76-82` (bare `<Canvas>`); no `role`/`aria-label` anywhere in `src/scene`.
- Category: Accessibility. Impact: screen readers announce an unlabeled graphic; the move text is only in the sr-only live region, so the cube itself is silent. WCAG 1.1.1.
- Fix: wrap with `role="img"` and a pt-BR `aria-label` (e.g. "Cubo mágico em 3D"; mark decorative on home). Keep the existing live region for the move.
- Command: `$impeccable harden`.

**[P2] Step page does not fit 360x740 without scrolling; goal text and speed picker fall below the fold** (owner: ui-pages)
- Location: `src/styles.css:99-118` (`.cube-area` `flex: 1 1 40dvh`, `min-height:220px`), `src/pages/StepPage.tsx:105,60-103`. Evidence: docs/qa/5/step1-mid-move-360x740.png (speed buttons cut at bottom edge, goal sentence not visible) and step8-done-360x740.png ("Terminar" plus clipped speed row).
- Category: Responsive. Impact: the "why" sentence for the stage (the main teaching text) is not seen without scrolling; cut-off buttons at the edge look like a bug. Intended design says controls below the cube, but the cube also takes touch (`touch-action:none`) over ~40% of the viewport, so scrolling must start outside it.
- Fix: put the goal sentence above the controls (or inside the move card), move speed into a collapsed row or the help panel, and reduce the cube share slightly on <=400px width heights; ensure nothing is half-cropped at 740px.
- Command: `$impeccable layout`.

**[P2] Confetti loops forever** (owner: ui-pages)
- Location: `src/styles.css:336-338` (`animation: fall linear infinite`), `src/components/Confetti.tsx:6-17`. Impact: auto-moving content longer than 5s with no pause; distracts seniors/readers on the finish screen. WCAG 2.2.2 (AA). Reduced motion is already handled (hidden), which is good.
- Fix: play a finite number of iterations (e.g. 3 cycles, `animation-fill-mode: forwards`, or unmount after ~6s) instead of `infinite`.
- Command: `$impeccable animate`.

### P3 (polish)

**[P3] Bundle loads three.js eagerly for the home screen** (owner: ui-pages)
- Location: `src/pages/*.tsx` import `../scene` statically. Impact: slower first paint on low-end phones; the home screen is the only thing needed first. Fix: `React.lazy` the scene, with a plain cube-area placeholder (reserve box size to avoid layout shift). Command: `$impeccable optimize`.

**[P3] Hard-coded hex literals outside the token block** (owner: ui-pages / scene-3d)
- Location: `src/components/Confetti.tsx:1`, `src/scene/palette.ts:19-33` (the 3D palette is a separate source from CSS tokens by necessity; confetti could read the CSS tokens/palette). Impact: drift risk only. Command: `$impeccable polish`.

**[P3] Straight quotes in copy and stale DESIGN.md** (owner: ui-pages for copy, docs owner for DESIGN.md)
- Location: `src/i18n/pt-BR.ts` strings such as `Aperte "Embaralhar"` / `Aperte "Tocar"` (screenshots setup-360x740, step1-start-1440x900); `DESIGN.md:29-34` still mentions the removed toggle and variants checkpoint. Fix: use typographic quotes or bold the button name; refresh DESIGN.md. Command: `$impeccable clarify`.

## Patterns and Systemic Issues
- Only one systemic theme: state-driven screen switching without a11y handoff (focus/title/announcement), see P2 first item.
- Touch targets, contrast and tokens are NOT systemic problems: no issue found.

## Positive Findings
- Contrast (computed): ink `#2b2140` on bg `#fff4e0` about 14:1; muted `#5a4d73` on `#fff4e0` about 7:1; ink on primary yellow and accent pink above 8:1; focus ring `#1e5bff` on cream about 5.7:1. All AA, most AAA.
- Targets: `.btn`, `.link`, `summary` min-height 48px; main actions 64px; disabled state is dashed plus muted, not opacity-only.
- Visible 4px focus ring with offset (`styles.css:79-82`); native buttons everywhere; `aria-pressed` on speed, `aria-expanded` on help, grouped controls with labels; `lang="pt-BR"`.
- Keyboard shortcuts are guarded against double activation on native controls (`useShortcuts.ts:10-36`).
- Reduced motion handled with an alternative, not a global kill: slower turns (`scene/playback.ts:32`), no arrow pulse (`NextMoveArrow.tsx:72`), confetti removed, transitions off; state changes remain visible.
- Orbit gesture sets `touch-action:none` on the canvas and clears reset on start (`CubeCanvas.tsx:66-81`); zoom/pan disabled and azimuth limited so users cannot lose the cube. (Real touch gesture untested here.)
- Fonts self-hosted, subsetted to latin and four weights; body 18px; `.next-slot` reserves space so the primary button does not shift layout.
- Cube centered and fully visible at all captured viewports; 1440x900 two-column layout is clear and uncluttered.

## Recommended Actions
1. [P2] `$impeccable harden`: focus the new h1 and update `document.title` on screen change; label the canvas.
2. [P2] `$impeccable layout`: make the step page fit 360x740 cleanly (goal text visible, speed not half-cropped).
3. [P2] `$impeccable polish`: visible chevrons on `details` summaries.
4. [P2] `$impeccable animate`: finite confetti.
5. [P3] `$impeccable optimize`: lazy-load the scene.
6. [P3] `$impeccable clarify`: typographic quotes; refresh DESIGN.md.
7. [P3] `$impeccable polish`: final pass.

Untested: real touch gestures on a device, rendered contrast of the 3D stickers against cube-area tint, text zoom/200% scaling, 768x1024 screenshots (not viewed), Safari/Firefox rendering.
