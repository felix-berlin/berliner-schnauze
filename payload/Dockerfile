# Payload CMS image. Build from the repo root (workspace + root lockfile):
#   docker build -f payload/Dockerfile .
# Ignore rules: payload/Dockerfile.dockerignore (website/.dockerignore is the web image's).
# `next build` needs no database and no secrets; all runtime env (DATABASE_URL,
# PAYLOAD_SECRET, PAYLOAD_SERVER_URL) comes from compose at start.
FROM mirror.gcr.io/library/node:26-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS build
WORKDIR /repo
# pnpm version pinned by `packageManager` in the root package.json.
# Node 25+ no longer bundles corepack.
RUN npm install -g corepack && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY patches/ patches/
# Every workspace manifest: a frozen install checks the lockfile against all of them.
COPY payload/package.json payload/
COPY shared/package.json shared/
COPY website/package.json website/
RUN pnpm install --frozen-lockfile --filter payload-app...
COPY shared/ shared/
COPY payload/ payload/
RUN pnpm --filter payload-app build \
  && mkdir /empty-media

FROM --platform=$BUILDPLATFORM mirror.gcr.io/library/node:26-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS infisical-cli
ARG TARGETARCH
ARG INFISICAL_CLI_VERSION=0.46.3
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && rm -rf /var/lib/apt/lists/* \
 && case "$TARGETARCH" in \
      amd64) checksum=02796ba189f44a26d5cbbcb8e00839db1a81201a560c5cc6d1447e9627026c02 ;; \
      arm64) checksum=1b0c13eda3289fd2056e1e1182e3f4eb576faa11b687caa0b9fe69a69fff39ac ;; \
      *) echo "Unsupported Infisical CLI architecture: $TARGETARCH" >&2; exit 1 ;; \
    esac \
 && archive="cli_${INFISICAL_CLI_VERSION}_linux_${TARGETARCH}.tar.gz" \
 && curl -fsSL "https://github.com/Infisical/cli/releases/download/v${INFISICAL_CLI_VERSION}/${archive}" -o "/tmp/${archive}" \
 && printf '%s  %s\n' "$checksum" "/tmp/${archive}" | sha256sum -c - \
 && tar -xzf "/tmp/${archive}" -C /tmp infisical \
 && install -D -m 0755 /tmp/infisical /out/infisical \
 && rm -f "/tmp/${archive}" /tmp/infisical

FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:1999add58ac3e8267655ac284abb7a518edd4bc39c2d41fa77beb50844421661
WORKDIR /app
COPY --from=build /repo/payload/.next/standalone/ ./
COPY --from=build /repo/payload/.next/static/ payload/.next/static/
COPY website/server/infisical-entrypoint.mjs infisical-entrypoint.mjs
COPY --from=infisical-cli /out/infisical /usr/local/bin/infisical
# Owned by nonroot, so a fresh named volume mounted here inherits it.
COPY --from=build --chown=nonroot:nonroot /empty-media /app/media

ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3001 MEDIA_DIR=/app/media
EXPOSE 3001
ENTRYPOINT ["/nodejs/bin/node", "/app/infisical-entrypoint.mjs"]
CMD ["payload/server.js"]
