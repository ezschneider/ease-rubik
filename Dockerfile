# syntax=docker/dockerfile:1

# Shared dependency layer: installs exactly what package-lock.json pins.
FROM node:lts-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Full source build (type-check + Vite production bundle).
FROM deps AS build
COPY . .
RUN npm run build

# Dev server with hot reload; source is bind-mounted by docker-compose.yml.
FROM deps AS dev
EXPOSE 5173
CMD ["npm", "run", "dev"]

# Quality gate: lint, type-check and unit tests.
FROM deps AS test
COPY . .
CMD ["npm", "run", "test:all"]

# Production: static bundle served by nginx with SPA fallback.
FROM nginx:alpine AS web
COPY scripts/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=5s --timeout=3s --retries=10 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
