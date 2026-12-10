# Design critique, iteration 6 (based on docs/qa/5 screenshots)

Method: DEGRADED: single-context (delegated read-only run). Assessment A only, from the screenshots in docs/qa/5/, DESIGN.md and src/i18n/pt-BR.ts. No detector or browser run, no snapshot saved. Alternate themes and the color-blind toggle were removed on purpose and are not critiqued.

Screens viewed: all at 360x740; home, step1-start, finish at 768x1024 and 1440x900.

## Overall impression

The foundation is right: warm cream palette, thick dark outlines, hard offset shadows, rounded buttons, a chunky rounded display font, and a cube that really is the hero (large, centered, toon-shaded, with a yellow slice highlight and a fat pink arrow for the move). The pt-BR tone is warm and mostly jargon-free. It reads as "friendly" but not yet as "children's book / casual game": there is no character, no illustration, no sticker-like decoration and no celebration. Everything outside the cube is a flat cream page with outlined pills, which is close to a tidy, generic "rounded UI kit". The biggest opportunity is to add personality and reward (finish screen, home) and to fix the step screen so the one important thing, the move text plus the Play/Next controls, is always visible without scrolling at 360x740. Large viewports waste a lot of space.

Rating: 6.5 / 10 (good bones and clear, but under-delivers on delight and has layout problems on phone-critical flows and wide screens).

## What works

- Cube as hero: big framed stage, strong contrast of saturated stickers on black cubies against cream. The yellow slice highlight plus pink curved arrow (step1-mid-move, step5-start) show which layer to turn and which way, without reading text.
- Consistent component language: 3-4px dark outline, hard drop shadow, pill buttons, same on every screen. Dashed outline for disabled buttons (Giro anterior, Próximo giro) is a clever, cartoon-appropriate disabled state.
- Single obvious primary on Home/Finish (yellow Começar / Resolver de novo), big and thumb-friendly. Progress dots (Passo 1 de 8) are simple and readable.
- Microcopy highlights: "Sem problemas, acontece com todo mundo!", "Que orgulho!", "Pegue seu cubo e vamos juntos!", stage names like "A margarida" and "A cruz branca" are charming metaphors. The move sentence is short ("Gire a face da direita para cima") with direction in plain words rather than R/U'.

## Prioritized issues

### 1. HIGH. Step screen at 360x740: the key controls fall off the fold and a clipped element shows at the bottom
Evidence: step1-start-360x740, step1-mid-move-360x740, step5-start-360x740, step8-done-360x740. Rounded tops of three round shapes (the stage/next row) peek at the bottom edge (y~700-740) and step8-done has "Terminar" cut by them. The goal text, speed, "Ver notação", "Meu cubo não ficou igual" and the way to go to the next step are not visible and there is a dead gap (about 80px) before the cut-off shapes in step1. Users, especially seniors, will see a half-hidden element and not know the page scrolls.
Recommendation: make the step layout one deliberate viewport on phones: stage (cube) height capped so move card + Play + row of 3 + the primary "Próximo passo" fit in 740px; or turn the bottom shapes into a deliberate fixed bottom bar. Remove the dead gap. Make sure nothing is half-cut (no peeking). Consider merging "Giro anterior / Próximo giro / Repetir" into a lighter control so Play is the only strong button.
Owner: ui-pages (layout), scene-3d (stage aspect/height).

### 2. HIGH. Two competing primary buttons and unclear "what do I do next"
Evidence: step1-start-360x740 (pink Tocar, giant), step8-done-360x740 (pink Ver de novo + yellow Terminar), setup-done-360x740 (pink Ver de novo + yellow Estou pronto). DESIGN.md says only one big primary per screen. Pink Play is the largest, loudest element every time, while the real goal (go to next step) is yellow, lower and sometimes off screen. After the last move, "Ver de novo" is still the loudest, with "Terminar" below it. The move counter "Giro 26 de 26" in step8 plus a replay-looking primary tells a beginner nothing about being finished.
Recommendation: after the last move of a step, promote the yellow "Próximo passo/Terminar" to the single large button and demote replay to a normal outlined button; give the pink color to Play only while there is something to play. Add a short encouraging line when the step ends ("Pronto! Esse passo acabou.").
Owner: ui-pages.

### 3. HIGH. Finish screen is a missed peak moment
Evidence: finish-360x740, finish-768x1024, finish-1440x900. "Você conseguiu!" is the emotional end, but the screen is nearly identical to Home: same solved cube, same cream panel, same button. No confetti, stars, bounce, character or sound; the cube is static (as shown) and the title at 360 wraps into two huge lines. For kids and seniors this is the reward they came for. DESIGN.md already promises confetti and idle bounce (respecting prefers-reduced-motion).
Recommendation: cube does a happy hop or spin, flat-color confetti/stars around the stage (CSS or simple sprites, disabled under reduced motion), a badge/sticker ("Mestre do cubo"), keep one button. Shorten the 360 title size so it fits on one line or break it intentionally ("Você / conseguiu!").
Owner: ui-pages (celebration, layout), scene-3d (cube hop/spin).

### 4. MEDIUM. Large screens waste space; 768x1024 has a gap; Home 1440x900 is sparse
Evidence:
- home-1440x900: the cube panel is a tall narrow rectangle on the left with a lot of empty cream above and below the cube; the cube occupies roughly 55% of the panel width and the right column holds only a small title, one line and a button, floating vertically centered, with very large empty right margin. It feels like a half-finished layout, and the title (about 52px) is small relative to the screen.
- step1-start-768x1024: after the 3 control buttons there is a ~100px dead gap before "Velocidade", and the lower text (goal, "Ver notação", "Meu cubo não ficou igual") is plain small text sitting loose at the bottom edge, nearly clipped.
- step1-start-1440x900: the right column is top-aligned, ends at y~600 with 300px of emptiness; the cube sits in a stage that is taller than needed; the right column is ~540px wide while the cube column has big side margins.
- finish-1440x900: same left-panel/right-text split, vertically centered text, fine but sparse.
Recommendation: on wide screens, scale the cube up inside a wider (landscape-ish) stage or fit the camera to the stage so the cube fills about 75% of it; center the whole two-column composition with a max-width and balanced gutters; make Home title and tagline larger (e.g. title 72px, tagline 24px) and add a friendly illustration/decoration (clouds, stars, a cube mascot) to the empty side. For 768 tall, either cap the stage height so everything fits, or move Velocidade/goal into a clear card directly under controls with a consistent gap (no 100px hole). Group the lower info in one card or remove it from the main path.
Owner: ui-pages (layout), scene-3d (camera fit/zoom).

### 5. MEDIUM. Cartoon identity is thin: no character, no illustration, flat background, tiny secondary text
Evidence: home-360x740, home-768x1024, setup-360x740. The page is cream, a big beige panel, a wordmark and a button. The wordmark "ease-rubik" is lowercase, hyphenated and technical (reads like a repo name, not a toy). Secondary text is small and light: "Pegue seu cubo e vamos juntos!" (about 14px, muted purple-grey) on Home, "Giro 0 de 4" (about 15px, grey), "Passo 1 de 8" (about 15px), "Velocidade" and speed pills. These violate the >= 18px rule and the muted grey-purple on cream is near AA borderline for small text. "Como segurar o cubo" (setup) is a white, left-aligned bold 14px label in a big empty pill that looks like a text field, not a friendly help button.
Recommendation: add one simple mascot/sticker element (a smiling cube face, a hand holding a cube) on Home and in "Como segurar o cubo", use a more playful name lockup (e.g. "Cubo Fácil" or a logo with the cube), raise all secondary text to >= 18px and darken the muted color, make "Como segurar o cubo" a labelled button with an icon (hand/cube) and a visible chevron, and turn "Ver notação" and "Meu cubo não ficou igual" into real buttons or clear text-buttons with outline style (today "Ver notação" is plain bold text and the other is an underlined link, with inconsistent alignment).
Owner: ui-pages; scene-3d for the mascot cube if it is 3D.

### 6. MEDIUM. Microcopy: mostly warm, but jargon and ambiguity remain in the instructions
Evidence (src/i18n/pt-BR.ts):
- "face" ("Gire a face da direita para cima"), "camada", "peças de borda", "cantos", "centro" and "notação" are cubing terms. Beginners may not know "face" or "borda" vs "canto". Prefer "Gire o lado direito para cima" (or "a parte da direita"), "peças do meio do lado" / "peças dos cantos", and show them highlighted. "Ver notação" / "Notação deste giro" is pure jargon; if kept, label it "Ver código do giro (para quem curte)" or hide it from the main flow.
- "Gire a face de trás meia volta (duas vezes)" is clear in text but the back face is invisible from the default angle (setup-done-360x740 shows a "back" turn). Add "(o lado que fica atrás do cubo)" or rotate the camera to show it automatically.
- Direction words: for the right face "para cima" and for U "para a esquerda" assume the user already holds the cube as asked; ensure the hold instruction is one tap away at every step (today it appears only in setup and in help). F/B use "no sentido horário", which is the only place with a harder concept and the legend is hidden elsewhere; replace with "como os ponteiros do relógio", which is also in the legend ("Horário é o sentido dos ponteiros...").
- "Aperte "Tocar" para ver o primeiro giro." uses straight quotes and "Tocar" (like touching?); "Ver o giro" or "Mostrar o giro" is clearer, and use typographic quotes or no quotes (the button is visible). Same for "Aperte "Embaralhar"".
- "Quer tentar de novo com outro embaralhado?" (finish) and "com um novo embaralhado" (help tip 4): "embaralhado" as a noun is awkward; use "com outra mistura" or "embaralhar de novo".
- "Giro" is used both for "one turn" and as button text ("Giro anterior", "Próximo giro") in tiny wrapped two-line buttons at 360px ("Giro / anterior"); shorten to "Voltar" / "Próximo" with icons only plus visible labels.
- The setup hold instruction (holdBody, about 45 words, four direction words in quotes) is too long for the audience; split in 2 short sentences plus a small picture of the cube with the yellow top and green front labelled.
- Positive: errors never blame the user ("Sem problemas..."), and "Meu cubo não ficou igual" is a good first-person phrase.
Owner: ui-pages (i18n pt-BR copy via src/i18n/pt-BR.ts).

### 7. LOW. Setup screen density and flow
Evidence: setup-360x740, setup-done-360x740. Initial setup has a huge stage and only part of the instruction visible; after scrambling, there are 5 controls (stage, hold pill, instruction, Ver de novo, 3-button row, Estou pronto) in 740px and the "Igual ao da tela?" hint is 16px. It works but is busy compared to the rest of the app.
Recommendation: reduce the stage a little during scramble, hide the hold pill after first use, and keep a single primary (Estou pronto) with the replay as secondary.
Owner: ui-pages.

### 8. LOW. 3D readability details
Evidence: step1-mid-move-360x740, step5-start-360x740. The highlighted slice glow is a flat pale yellow halo that merges with the stage background (both are warm yellow), so it reads weaker than the arrow. The off-white stickers (white face) are cream-colored and nearly the same as the page background, which weakens the "white" cross/corners stages. In step5 the pink arrow is partly cut by the stage top edge.
Recommendation: use a darker/more saturated outline or a white-and-dark double outline for the active slice; make white stickers slightly cooler white with outline; recenter the camera/arrow so it is never cropped.
Owner: scene-3d.

## Persona notes

- Child (8 years): wants fun; Home and Finish give little delight; words like "face", "notação", "camada" will stop them; the pink Play is easy to find (good).
- Senior (70 years): small grey secondary text (< 18px), two-line tiny buttons, links that do not look tappable ("Meu cubo não ficou igual", "Ver notação"), and controls half-hidden at the bottom of 360x740 are likely stumbling blocks.
- Phone-first beginner: the step screen should be one glance: cube, one sentence, one big button. Today it needs scrolling to reach the next-step action.

## Quick wins (order of effort)

1. Fix the bottom-edge clipping/dead gap on the 360 step screen (issue 1).
2. Make one primary per state (issue 2).
3. Raise all secondary text to >= 18px and darken the muted color (issue 5).
4. Rewrite the jargon strings (issue 6).
5. Add finish celebration (issue 3), then wide-screen layout polish (issue 4).

## Top 5 for the report

1. HIGH: step screen at 360x740 clips/hides the controls and next-step action (ui-pages, scene-3d).
2. HIGH: pink Play competes with the yellow primary; unclear next action after the last move (ui-pages).
3. HIGH: finish screen has no celebration; it looks like Home (ui-pages, scene-3d).
4. MEDIUM: wide/tall layouts waste space (Home 1440x900, 768x1024 gap, step 1440x900 empty column) (ui-pages, scene-3d).
5. MEDIUM: cartoon identity is thin and secondary text is under 18px; microcopy still has jargon (face, notação, camada, "embaralhado") (ui-pages).

Overall rating: 6.5 / 10.
