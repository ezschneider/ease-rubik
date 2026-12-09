# DESIGN — ease-rubik

## Audience
Complete beginners of any age (young children to seniors), mostly on phones (360px portrait).

## Tone
Playful, warm, encouraging, zero jargon. Short sentences. Never blame the user.

## Aesthetic: simple cartoon
Friendly children's-book / casual mobile game.
- Thick dark outlines (~3–4px UI, thick `Outlines` in 3D), rounded shapes.
- Flat 2–3 tone shading (3-step toon gradient on the cube).
- Saturated but soft colors; lots of whitespace; the cube is the hero.
- No clutter, no generic SaaS look (no thin gray cards, no gradients-on-everything).

## Typography
- Display (titles): one rounded display font (candidate: Baloo 2 / Fredoka).
- Body: one highly legible font (candidate: Nunito / Atkinson Hyperlegible), >= 18px.

## Layout rules
- Cube fully visible and centered at all viewports; controls below it on phones.
- Touch targets >= 48px; visible focus ring; WCAG AA contrast.
- Primary action ("Próximo passo", "Começar") is one big button, only one per screen.

## Motion
- Turns: quarter-turn with subtle squash-and-stretch easing; gentle idle bounce when paused.
- `prefers-reduced-motion`: no bounce/confetti/idle motion, slower turns.

## Accessibility
- Color-blind toggle adds a symbol to every sticker color.
- Keyboard: Space play/pause, ←/→ prev/next move, Enter next step. aria-live announces the move.

## Status
Palette, outline weight and fonts are finalized at the visual-direction checkpoint (user picks from 2–3 variants).
