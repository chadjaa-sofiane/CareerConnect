# CareerConnect

Job board web application, organised as a Yarn (v1) workspaces monorepo:

| Workspace | Path      | Stack                                                                 |
| --------- | --------- | --------------------------------------------------------------------- |
| `@careerconnect/client` | `client/` | React 17 (Vite), Tailwind CSS v4 + shadcn/ui, Material UI v4, Apollo Client |
| `@careerconnect/server` | `server/` | TypeScript, Express, Apollo Server 2, type-graphql, Mongoose (MongoDB) |

```
.
├── client/               # React app  (client/Dockerfile -> nginx image)
├── server/               # GraphQL API (server/Dockerfile -> node image)
│   ├── src/
│   └── public/images/    # static assets + images uploaded before the S3 switch (new uploads -> S3 bucket)
├── docker-compose.yml    # mongo + seaweedfs (S3) + server + client
├── .env.example
├── package.json          # workspaces + root scripts
└── yarn.lock             # single lockfile for both workspaces
```

## Prerequisites

- Node.js >= 18 (`.nvmrc` pins 20) and Yarn 1.x (`corepack enable` or `npm i -g yarn`).
  The repo ships a pinned Yarn release in `.yarn/releases`, selected automatically through `.yarnrc`.
- MongoDB running locally on `127.0.0.1:27017` for local development (or run just the DB with
  `docker compose up -d mongo` and set `MONGO_URI=mongodb://127.0.0.1:27017/devolopment` – note the
  compose file does not publish the mongo port by default, add `ports: ["27017:27017"]` if you want that).

## Local development (single command)

```bash
yarn install      # installs both workspaces into the root node_modules
yarn dev          # runs the API (ts-node-dev, :5000) and the Vite dev server (:3000) together
```

Open http://localhost:3000. The Vite dev server proxies `/graphql` and `/images/*` to the API on
port 5000 (`server.proxy` in `client/vite.config.js`), so the client always uses relative URLs.

Other root scripts:

| Command           | What it does                                                        |
| ----------------- | ------------------------------------------------------------------- |
| `yarn dev:server` / `yarn dev:client` | run a single workspace                          |
| `yarn build`      | compiles the API to `server/dist` and builds the client to `client/dist` |
| `yarn start`      | starts the compiled API in production mode                          |
| `yarn test`       | runs the API test suite (`server/test`, see below)                  |
| `yarn clean`      | removes `node_modules`, `server/dist`, `client/dist`                |
| `yarn workspace @careerconnect/server add <pkg>` | add a dependency to one workspace    |

### Tests (API)

`yarn test` runs `server/test/*.test.ts` with Node's built-in test runner (through `ts-node`). The tests
execute GraphQL operations against the real schema (resolvers + auth checker) and a real MongoDB:

- by default an in-memory `mongod` is started with `mongodb-memory-server` (MongoDB 5.0.19, same as
  docker-compose; the binary is downloaded once on first run, override with `MONGOMS_VERSION`);
- or set `MONGO_TEST_URI` to use a running server instead, e.g.
  `MONGO_TEST_URI=mongodb://127.0.0.1:27017 yarn test` - each test file creates its own throw-away
  database and drops it at the end.

### Job applications - access rules

Applications ("requests") live inside their post document (`Post.requests`). The API enforces:

- **Applying** (`sendRequest`, job seekers only): the message must not be empty/whitespace (it is stored
  trimmed), the post must be open (`close: false`), and a job seeker can have only one application per
  post (withdraw it with `deleteRequest` to apply again). The write is a single conditional update, so
  concurrent submissions cannot create duplicates.
- **Reading** (`Post.requests`): only the post's owner gets the applications; for everyone else
  (anonymous visitors, other employers, job seekers - including the applicant) the list is empty.
- **Users' private fields** (field resolvers in `server/src/resolvers/privacy.ts`, applied to every query
  and populated reference): `ipAdrresses` is returned to the user themself only; a job seeker's `email`,
  `phone` and `adress` are returned to the user themself and to employers who own a post they applied
  to, and are `null` for everyone else. Employers' `email`/`phone`/`adress` remain public (the post page
  shows the employer's email as the job contact).

### UI components (client)

Tailwind CSS v4 is wired through `@tailwindcss/vite`; shadcn/ui is configured in `client/components.json`
(JavaScript, `@/` alias -> `client/src`). Components live in `client/src/components/ui/`; add more with
`cd client && npx shadcn@latest add <component>`. The shadcn color tokens in `client/src/index.css` are mapped
to the existing Material UI theme (primary `#1a237e`, secondary deep-orange, paper `#f0f0f0`).

### Environment variables (API)

Read from the process environment or `server/.env` (see `.env.example`):

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` requires the two secrets below |
| `PORT` | `5000` (dev) / `3000` (prod) | HTTP port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/devolopment` (dev) | full connection string; overrides everything else |
| `DB_USER_NAME`, `DB_PASSWORD`, `DB_CLUSTER_HOST`, `DB_NAME`, `DB_PORT` | – | legacy Atlas / local settings, used only when `MONGO_URI` is not set |
| `ACCESS_SECRET_TOKEN`, `REFRESH_SECRET_TOKEN` | fixed dev values | JWT secrets |
| `PUBLIC_DIR` | `server/public` | static files; images uploaded before the S3 switch are still served from `<PUBLIC_DIR>/images/...` |
| `S3_ENDPOINT` | – | S3-compatible endpoint for uploads (`http://seaweedfs:8333` in compose). **Unset = uploads are written to `<PUBLIC_DIR>/images` as before** |
| `S3_PUBLIC_URL` | `S3_ENDPOINT` | base URL browsers load images from (`http://localhost:8333` in compose) |
| `S3_BUCKET`, `S3_REGION` | `careerconnect-images`, `us-east-1` | bucket name / signing region (any region works for SeaweedFS) |
| `S3_ACCESS_KEY`, `S3_SECRET_KEY` | – | required when `S3_ENDPOINT` is set |

#### How images are stored

MongoDB only holds a storage **key** such as `profiles/ouss_1631518128028.jpeg` (`User.profileImage`,
`Blogs.imageUrl`). The API turns keys into URLs in GraphQL field resolvers (`src/resolvers/imageUrls.ts`):
keys that exist under `<PUBLIC_DIR>/images` (pre-S3 uploads, seed images) resolve to `/images/<key>` and
are served by express/nginx as before; every other key resolves to `<S3_PUBLIC_URL>/<S3_BUCKET>/<key>`.
New uploads (`ChangeProfile`, `createBlog`) are validated by magic bytes (png/jpeg), pushed to the bucket
with `@aws-sdk/client-s3` (`src/lib/storage.ts`) and deleted from wherever they live when replaced/removed.

## Docker

Everything (MongoDB, API, client) runs from one compose file:

```bash
cp .env.example .env          # then set ACCESS_SECRET_TOKEN / REFRESH_SECRET_TOKEN
docker compose up --build -d  # or: yarn docker:up
docker compose logs -f        # or: yarn docker:logs
docker compose down           # or: yarn docker:down   (add -v to also delete the DB/uploads volumes)
```

- Client: http://localhost:3000 (`CLIENT_PORT` in `.env`). nginx serves the static build and
  reverse-proxies `/graphql` and `/images/*` to the `server` container, so no API URL is baked into the bundle.
- API: only reachable inside the compose network as `server:5000`; uncomment the `ports` block in
  `docker-compose.yml` to expose it on the host.
- S3-compatible object storage (SeaweedFS, `chrislusf/seaweedfs`): S3 API on http://localhost:8333
  (`S3_PORT`), file-browser UI on http://localhost:8888 (`S3_FILER_PORT`). The one-shot `seaweedfs-init`
  service creates the `S3_BUCKET` bucket (default `careerconnect-images`, anonymous read), registers the
  `S3_ACCESS_KEY` / `S3_SECRET_KEY` pair from `.env` as an admin identity, and exits. The API uploads
  profile/blog images there and returns bucket URLs (`S3_PUBLIC_URL`, must be reachable from the browser);
  the `server` service waits for `seaweedfs-init` to finish. Use any S3 client with
  path-style addressing (`--endpoint-url http://localhost:8333`, region can be anything).
  Create additional access keys at any time (hot-reloaded, no restart):

  ```bash
  KEY=$(openssl rand -hex 16); SECRET=$(openssl rand -hex 32)
  docker compose exec seaweedfs sh -c "echo 's3.configure -user app -access_key=$KEY -secret_key=$SECRET \
    -buckets=careerconnect-images -actions=Read,Write,List -apply' | weed shell -master=localhost:9333 -filer=localhost:8888"
  echo "access key: $KEY  secret: $SECRET"
  # list identities: ... "echo 's3.configure' | weed shell ..."      delete one: "... 's3.configure -user app -delete -apply' ..."
  ```
- Persistent data: named volumes `mongo-data` (database), `uploads` (`/app/server/public/images`) and
  `seaweedfs-data` (S3 objects, metadata and credentials).
- Both Dockerfiles use the **repository root as build context** (they need the root `package.json`,
  `yarn.lock` and the workspace `package.json`); each image installs only its own workspace's dependencies.

Build a single image manually:

```bash
docker build -f server/Dockerfile -t careerconnect-server .
docker build -f client/Dockerfile -t careerconnect-client .
```

### Smoke test after `docker compose up -d --build`

```bash
docker compose ps                                   # all three services "healthy"
curl -s http://localhost:3000/ | grep -o "<title>.*</title>"          # React app
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/dashboard/search   # 200 (SPA fallback)
curl -s -X POST http://localhost:3000/graphql -H 'content-type: application/json' \
     -d '{"query":"{ getAllStates }"}'              # {"data":{"getAllStates":[...]}}  (proxied to the API)
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" \
     http://localhost:3000/images/profiles/zepli_1631465219173.jpeg   # 200 image/jpeg (served by the API)
docker compose exec server wget -qO- http://127.0.0.1:5000/.well-known/apollo/server-health   # {"status":"pass"}
docker compose logs server | grep "connection with database"          # "... successfuly" = Mongo reachable
docker compose logs seaweedfs-init | tail -1                          # "bucket '...' ready, credentials applied"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8333/       # 403 = S3 gateway up *and* auth enforced
docker compose logs server | grep "image storage"                     # image storage: s3 bucket "careerconnect-images" @ http://seaweedfs:8333
# then upload a profile picture in the UI (dashboard -> settings) and check it landed in the bucket:
AWS_ACCESS_KEY_ID=$S3_ACCESS_KEY AWS_SECRET_ACCESS_KEY=$S3_SECRET_KEY aws --endpoint-url http://localhost:8333 s3 ls s3://careerconnect-images/profiles/
```
