# ============================================
# Multi-stage build: Build all packages, serve as single service
# ============================================

# --- Stage 1: Build ---
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/observer/package.json ./packages/observer/
COPY packages/server/package.json ./packages/server/
COPY packages/web/package.json ./packages/web/
COPY packages/cli/package.json ./packages/cli/

RUN npm ci

# Copy source
COPY tsconfig.json ./
COPY packages/shared/ ./packages/shared/
COPY packages/observer/ ./packages/observer/
COPY packages/server/ ./packages/server/
COPY packages/web/ ./packages/web/
COPY packages/cli/ ./packages/cli/

# Build all packages in order
RUN npm run build

# Remove devDependencies
RUN npm prune --omit=dev

# --- Stage 2: Production ---
FROM node:20-alpine AS production

WORKDIR /app

# Copy everything needed to run
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/package.json ./packages/shared/
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/observer/package.json ./packages/observer/
COPY --from=builder /app/packages/observer/dist ./packages/observer/dist
COPY --from=builder /app/packages/server/package.json ./packages/server/
COPY --from=builder /app/packages/server/dist ./packages/server/dist
COPY --from=builder /app/packages/web/dist ./packages/web/dist

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:8080/api/health || exit 1

CMD ["node", "packages/server/dist/index.js"]
