# DESIGN — ease-rubik

## Audience
Complete beginners of any age (young children to seniors), mostly on phones (360px portrait).

## Tone
Playful, warm, encouraging, zero jargon. Short sentences. Never blame the user.

## Aesthetic: simple cartoon ("candy", the only theme)
Friendly children's-book / casual mobile game.
- Thick dark outlines (3px UI, thick `Outlines` in 3D), rounded shapes, hard offset shadows.
- Flat 2–3 tone shading (3-step toon gradient on the cube).
- Warm cream background, sunny-yellow primary, pink accent; saturated but soft cube colors.
- Lots of whitespace; the cube is the hero. No clutter, no generic SaaS look.
- Tokens live in `:root` of `src/styles.css`; cube palette in `src/scene/palette.ts`.

## Typography
- Display (titles): Fredoka 600. Body: Nunito (400/700/800), always >= 18px. Self-hosted via `@fontsource`.

## Layout rules
- Cube fully visible and centered at all viewports. At 360x740 the cube, move text and the main controls fit the first viewport without scrolling.
- Touch targets >= 48px; visible focus ring; WCAG AA contrast.
- One primary action per screen. Nothing plays by itself: the yellow primary shows one turn at a time, with "Anterior" and "Ver de novo" below it; at the end the same button becomes "Próximo passo" (or "Estou pronto"/"Terminar").
- Wide screens: two columns (cube left, text/controls right), content centered, max width 1200px.

## Motion
- Turns: quarter-turn with subtle squash-and-stretch; gentle idle bounce when paused; finite confetti on Finish.
- `prefers-reduced-motion`: no bounce/confetti/idle motion, slower turns.

## Accessibility
- Keyboard: Space/→ next move, ← previous move, Enter next step. `aria-live` announces the current move. Focus moves to the new screen's heading on navigation; the canvas has a pt-BR accessible name.
- Decision (user): no color-blind symbol toggle and no alternate themes.
