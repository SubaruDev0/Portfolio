# syntax=docker/dockerfile:1

# ── Build ────────────────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS builder
WORKDIR /app

# Public site origin. It is baked into the build to configure the hosts the
# server trusts (see `security.allowedDomains` in astro.config.mjs).
ARG PUBLIC_SITE_URL=https://subarudev.com
ARG ALLOWED_HOSTS=
ENV PUBLIC_SITE_URL=$PUBLIC_SITE_URL \
    ALLOWED_HOSTS=$ALLOWED_HOSTS \
    ASTRO_TELEMETRY_DISABLED=1

# Install dependencies first for better layer caching.
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Keep only runtime dependencies for the final image.
RUN npm prune --omit=dev --no-audit --no-fund

# ── Runtime ──────────────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/deploy/scripts/migrate-files.mjs ./migrate-files.mjs

# Uploaded files live on a volume; creating it here makes the volume owned by `node`.
RUN mkdir -p /data/uploads && chown -R node:node /data

USER node
EXPOSE 3000

# Standalone Node server produced by @astrojs/node. Secrets (DATABASE_URL,
# ADMIN_SESSION_SECRET, ...) are read from the environment at runtime.
CMD ["node", "./dist/server/entry.mjs"]
