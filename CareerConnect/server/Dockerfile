# Build context must be the repository root:  docker build -f server/Dockerfile .
ARG NODE_VERSION=20

# ---------- 1. install all server deps (incl. dev deps needed to compile TS) ----------
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json yarn.lock .yarnrc ./
COPY .yarn ./.yarn
COPY server/package.json ./server/
# only server/package.json is present, so yarn installs just this workspace's deps
RUN yarn install --frozen-lockfile --network-timeout 100000

# ---------- 2. compile TypeScript -> server/dist ----------
FROM deps AS build
COPY server/tsconfig.json ./server/
COPY server/src ./server/src
RUN yarn workspace @careerconnect/server build

# ---------- 3. production-only node_modules ----------
FROM node:${NODE_VERSION}-alpine AS prod-deps
WORKDIR /app
COPY package.json yarn.lock .yarnrc ./
COPY .yarn ./.yarn
COPY server/package.json ./server/
RUN yarn install --frozen-lockfile --production --network-timeout 100000 && yarn cache clean

# ---------- 4. runtime image ----------
FROM node:${NODE_VERSION}-alpine AS runner
ENV NODE_ENV=production \
    PORT=5000 \
    PUBLIC_DIR=/app/server/public
WORKDIR /app
COPY --from=prod-deps --chown=node:node /app ./
COPY --from=build --chown=node:node /app/server/dist ./server/dist
# static assets + seed images; uploads land in /app/server/public/images (mounted as a volume in compose)
COPY --chown=node:node server/public ./server/public
USER node
EXPOSE 5000
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/.well-known/apollo/server-health" || exit 1
CMD ["node", "server/dist/index.js"]
