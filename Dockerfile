# syntax=docker/dockerfile:1
ARG NODE_IMAGE=node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214
FROM ${NODE_IMAGE} AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY vite.config.ts tsconfig.json ./
COPY src/ src/
COPY public/ public/
RUN --network=none npm run build

FROM ${NODE_IMAGE} AS leitor
WORKDIR /app
ENV NODE_ENV=production NITRO_HOST=0.0.0.0 NITRO_PORT=3000
# O usuário node precisa ler a aplicação mesmo se a cópia local usar umask 077.
COPY --from=build --chmod=u=rwX,go=rX /build/.output/ .output/
COPY --chmod=u=rwX,go=rX scripts/start.mjs scripts/health.mjs scripts/
COPY --chmod=u=rwX,go=rX scripts/volume.mjs operacao/scripts/
COPY --chmod=u=rwX,go=rX src/library/volume.server.ts operacao/src/library/
USER node
RUN --network=none test -r scripts/start.mjs && test -r scripts/health.mjs && test -r .output/server/index.mjs \
  && node --input-type=module -e "await import('./operacao/scripts/volume.mjs')"
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=6s --start-period=10s --retries=3 \
  CMD ["node", "scripts/health.mjs"]
CMD ["node", "scripts/start.mjs", "--volume"]
