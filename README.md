# ease-rubik

A beginner-friendly, cartoon-style 3D tutorial that teaches a 3x3 Rubik's Cube one step at a time. The cube is the hero: you see each move, read a short explanation, and press "Próximo passo" to go on.

- **Stack:** Vite, React, TypeScript (strict), React Three Fiber, cubing.js
- **UI language:** Brazilian Portuguese (pt-BR). Code, comments and docs are English.
- **Design:** see [DESIGN.md](DESIGN.md)

## Requirements

- Git
- Docker Desktop (Windows/macOS) or Docker Engine with Compose v2 (Linux)

Nothing else is needed on the host. Do not install Node.js or run `npm` on your machine; everything runs in containers.

## Commands

All commands are run from the repository root.

| Goal | Command | Result |
| --- | --- | --- |
| Start the dev server (hot reload) | `docker compose up dev` | http://localhost:5173 |
| Lint, type-check and unit tests | `docker compose run --build --rm test` | Exit code 0 when all pass |
| End-to-end tests (Playwright) | `docker compose run --build --rm e2e` | Runs against the `web` service |
| Production-like build (nginx) | `docker compose up --build -d web` | http://localhost:8080 |
| Stop containers | `docker compose down` | Keeps named volumes |

Notes:

- **`--build`** rebuilds the images from your current source. Without it, Docker may reuse an old image and you will test stale code. Use it after changing source files, Dockerfiles or `package.json`.
- **E2E and the `web` service:** `e2e` talks to the `web` service, which is started from the `ease-rubik-web` image. The `--build` flag on `e2e` does not rebuild `web`. To test your latest changes end to end, run `docker compose up --build -d web` first, then `docker compose run --build --rm e2e`.
- **Screenshots:** the `e2e` service mounts the whole repository, so files it writes (such as screenshots under `docs/qa/`) appear on your host.
- **Stopping:** `docker compose down` removes containers and networks only. Avoid `docker compose down -v`: the `-v` flag also deletes the named volumes (`dev_node_modules`, `e2e_node_modules`). Only use it when you intend to reset everything.

### After changing dependencies

The `dev` and `e2e` services keep `node_modules` in named volumes, so they do not pick up changes to `package.json` or `package-lock.json` on their own. After a dependency change, remove the matching volume and start again:

```sh
docker compose down
docker volume rm ease-rubik_dev_node_modules ease-rubik_e2e_node_modules
docker compose up dev
```

The volume prefix is the project folder name (`ease-rubik`). If `docker volume rm` reports that a volume does not exist, check the exact name with `docker volume ls`.

The `test` and `web` images install dependencies during their build, so `--build` is enough for them.

## Project structure

```
.
├── .claude/agents/     Agent role definitions (see below)
├── docs/               Project notes; docs/PROGRESS.md tracks progress
├── e2e/                Playwright end-to-end tests
├── scripts/            Support files, e.g. nginx.conf for the web image
├── src/
│   ├── i18n/           User-facing strings (pt-BR.ts)
│   ├── main.tsx        App entry point
│   └── App.tsx         Root component
├── Dockerfile          Multi-stage build: deps, build, dev, test, web
├── docker-compose.yml  Single Compose definition for all services
├── DESIGN.md           Audience, tone and visual rules
└── README.md
```

Planned folders, created as features land:

- `src/cube/`: cube logic (cubing.js wrapper, scrambles, solver stages) with unit tests
- `src/scene/`: React Three Fiber rendering (materials, outlines, turn animation)
- `src/components/`: shared UI components
- `src/pages/`: screens (Home, Setup, Step, Finish)

## Language rules

- **Code, identifiers, comments, commit messages, docs:** English.
- **User-facing text:** Brazilian Portuguese, and only in `src/i18n/pt-BR.ts`. Components import strings from there; do not hard-code visible text in components.
- Do not mix Portuguese and English in UI copy, except for established terms.

## Agent roles

Claude Code subagents live in `.claude/agents/`. Each one owns a part of the repository:

| Agent | Owns |
| --- | --- |
| `cube-engine` | `src/cube/`: cube logic, scrambles, solver and its unit tests |
| `scene-3d` | `src/scene/`: 3D rendering, animation and highlights |
| `ui-pages` | Screens, controls, accessibility and `src/i18n/pt-BR.ts` |
| `devops` | Dockerfile, `docker-compose.yml`, CI and build tooling |
| `visual-qa` | Playwright runs and screenshot review against DESIGN.md (does not edit `src/`) |
| `docs` | This README and project documentation |
