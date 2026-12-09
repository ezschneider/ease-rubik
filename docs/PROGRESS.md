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
