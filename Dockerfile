# syntax=docker/dockerfile:1
#
# Fleet Tracker web (Nx + Vite + Module Federation).
#
#   dev  (default for fleet-tracker-platform): Vite dev servers with hot reload.
#          staff-host :5200, dispatch :5201, map :5202.
#          Compose bind-mounts the source over /workspace for live edits.
#   prod : static build served by nginx on the same three ports. No hot reload.
#
#   docker build --target dev  -t fleet-tracker-web:dev  .
#   docker build --target prod -t fleet-tracker-web:prod .
#
# Debian (glibc) rather than Alpine: Vite 8 / Rolldown ship native binaries and
# glibc is the best-trodden path. Node 22 matches fleet-tracker-platform's
# existing web service; CI runs Node 24, so `--build-arg NODE_VERSION=24` works too.
ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-bookworm-slim AS deps
WORKDIR /workspace
# No Nx Cloud, no daemon (it is pointless and flaky in a container).
ENV NX_NO_CLOUD=true \
    NX_DAEMON=false \
    npm_config_update_notifier=false
# Manifests only, so `npm ci` stays cached until a dependency actually changes.
# Workspace packages are libs/shared/* (see "workspaces" in package.json).
COPY package.json package-lock.json ./
COPY libs/shared/data-access/package.json libs/shared/data-access/
COPY libs/shared/ui/package.json libs/shared/ui/
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund \
 && sha256sum package-lock.json | cut -d' ' -f1 > node_modules/.package-lock.sha256

# ---------------------------------------------------------------- dev
FROM deps AS dev
COPY . .
COPY docker/dev-entrypoint.sh /usr/local/bin/dev-entrypoint.sh
RUN chmod +x /usr/local/bin/dev-entrypoint.sh
EXPOSE 5200 5201 5202
ENTRYPOINT ["dev-entrypoint.sh"]
# --host=0.0.0.0: the Vite configs default to 127.0.0.1, which Docker cannot publish.
CMD ["npm", "run", "dev:staff", "--", "--host=0.0.0.0"]

# ---------------------------------------------------------------- build
FROM deps AS build
COPY . .
# Vite bakes VITE_* in at BUILD time (dev reads apps/staff-host/.env.development
# instead; production mode does not). All of these are browser-visible, public
# values: the OIDC client is public (PKCE), so there is no client secret here.
# The browser, not the container, talks to FusionAuth, hence localhost.
ARG VITE_OIDC_AUTHORITY=http://localhost:9011
ARG VITE_OIDC_CLIENT_ID=8f3c1a20-6b4e-4d11-9c7a-2e5b0f1d6a90
ARG VITE_OIDC_REDIRECT_URI=http://localhost:5200/
# Local-demo persona UUID (see .env.local.example); empty by default.
ARG VITE_DEV_BEARER
ENV VITE_OIDC_AUTHORITY=$VITE_OIDC_AUTHORITY \
    VITE_OIDC_CLIENT_ID=$VITE_OIDC_CLIENT_ID \
    VITE_OIDC_REDIRECT_URI=$VITE_OIDC_REDIRECT_URI \
    VITE_DEV_BEARER=$VITE_DEV_BEARER
RUN npx nx run-many -t build -p staff-host dispatch map

# ---------------------------------------------------------------- prod
FROM nginx:1.27-alpine AS prod
COPY --from=build /workspace/apps/staff-host/dist /usr/share/nginx/html/staff-host
COPY --from=build /workspace/apps/dispatch/dist   /usr/share/nginx/html/dispatch
COPY --from=build /workspace/apps/map/dist        /usr/share/nginx/html/map
# The nginx image runs envsubst over /etc/nginx/templates/*.template at start.
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
ENV API_UPSTREAM=http://be-api:18080
EXPOSE 5200 5201 5202
