# Build context must be the repository root:  docker build -f client/Dockerfile .
ARG NODE_VERSION=20
ARG NGINX_VERSION=1.27

# ---------- 1. build the static React bundle (Vite -> client/dist) ----------
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
COPY package.json yarn.lock .yarnrc ./
COPY .yarn ./.yarn
COPY client/package.json ./client/
# only client/package.json is present, so yarn installs just this workspace's deps
RUN yarn install --frozen-lockfile --network-timeout 100000
COPY client ./client
RUN yarn workspace @careerconnect/client build

# ---------- 2. serve it with nginx (also reverse-proxies /graphql and /images to the API) ----------
FROM nginx:${NGINX_VERSION}-alpine AS runner
# host:port of the GraphQL API; the nginx entrypoint substitutes it into the template at startup
ENV API_UPSTREAM=server:5000
COPY client/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ > /dev/null || exit 1
