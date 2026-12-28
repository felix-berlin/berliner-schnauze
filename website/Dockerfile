# Runtime-only image: `dist/` is built beforehand (CI or `pnpm build:local`),
# so build secrets never enter a layer. The server bundle has every dep inlined
# (vite.ssr.noExternal) except Takumi, the native renderer of the share images. Only that is installed below,
# on the build platform with the prebuilt binary of the target (no install scripts, so no emulation).
FROM --platform=$BUILDPLATFORM mirror.gcr.io/library/node:26-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS og-deps
ARG TARGETARCH
# server/og-deps pins it with a package-lock (transitive deps too). website/package.json is only read to check
# that its versions match, never installed (it would run the pnpm-only preinstall).
# The `ls` fails the build when npm silently skipped the platform binary (an optional dependency).
COPY package.json /meta/package.json
WORKDIR /deps
COPY server/og-deps/package.json server/og-deps/package-lock.json ./
RUN node -e "const w=require('/meta/package.json').dependencies,o=require('./package.json').dependencies;for(const n in o)if(o[n]!==w[n])throw new Error('server/og-deps: '+n+' '+o[n]+' != website '+w[n])" \
 && npm ci --omit=dev --ignore-scripts --no-audit --no-fund \
      --os=linux --libc=glibc --cpu="$([ "$TARGETARCH" = amd64 ] && echo x64 || echo "$TARGETARCH")" \
 && ls node_modules/@takumi-rs/core-linux-*-gnu/*.node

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
COPY server/ server/
COPY dist/ dist/
COPY --from=infisical-cli /out/infisical /usr/local/bin/infisical
COPY --from=og-deps /deps/node_modules node_modules/

ENV HOST=0.0.0.0 PORT=4321 NODE_ENV=production
EXPOSE 4321
ENTRYPOINT ["/nodejs/bin/node", "/app/server/infisical-entrypoint.mjs"]
CMD ["server/index.mjs"]
