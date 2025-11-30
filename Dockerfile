# Dockerfile für Website-Change-Monitor
# Erstellt mit GitHub Copilot zur Containerisierung der Nuxt 4 Anwendung

FROM node:22-alpine AS base

# Security: Update all packages to latest versions
RUN apk update && apk upgrade --no-cache

# pnpm installieren
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Dependencies installieren
FROM base AS deps
COPY package.json ./
# Lock-File kopieren falls vorhanden
COPY pnpm-lock.yaml* ./
RUN pnpm install

# Builder Stage
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Nuxt Build
RUN pnpm build

# Production Stage
FROM base AS runner
ENV NODE_ENV=production

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package.json ./package.json

# Data-Verzeichnis für JSON-Persistenz erstellen
RUN mkdir -p /app/data && \
    echo '[]' > /app/data/urls.json && \
    echo '[]' > /app/data/crawls.json && \
    echo '[]' > /app/data/changes.json

# Port freigeben
EXPOSE 3000

# Healthcheck für Container
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

# App starten
CMD ["node", ".output/server/index.mjs"]
