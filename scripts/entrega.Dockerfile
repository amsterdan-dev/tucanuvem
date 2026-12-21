FROM node:26-bookworm-slim AS validar
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /opt/leitor
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
ENV HOME=/tmp CI=1 NO_UPDATE_NOTIFIER=1
