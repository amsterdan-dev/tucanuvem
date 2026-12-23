# syntax=docker/dockerfile:1
ARG NODE_IMAGE=node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214
FROM ${NODE_IMAGE} AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY vite.config.ts tsconfig.json ./
COPY src/ src/
COPY public/ public/
RUN npm --offline run build

FROM ${NODE_IMAGE} AS leitor
WORKDIR /app
ENV NODE_ENV=production
# O usuário node precisa ler a aplicação mesmo se a cópia local usar umask 077.
COPY --from=build --chmod=u=rwX,go=rX /build/.output/ .output/
COPY --chmod=u=rwX,go=rX scripts/start.mjs scripts/health.mjs scripts/bridge.mjs scripts/
COPY --from=build /build/node_modules/jose operacao/node_modules/jose
COPY --chmod=u=rwX,go=rX scripts/volume.mjs scripts/receber.sh scripts/operator.mjs scripts/delta.mjs operacao/scripts/
COPY --chmod=u=rwX,go=rX src/library/volume.server.ts src/library/model.ts operacao/src/library/
USER node
RUN test -r scripts/start.mjs && test -r scripts/health.mjs && test -r .output/server/index.mjs \
  && node --input-type=module -e "await import('./operacao/scripts/operator.mjs')"
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=6s --start-period=10s --retries=3 \
  CMD ["node", "scripts/health.mjs"]
CMD ["node", "scripts/start.mjs", "--volume"]
