FROM node:22-bookworm-slim AS base

WORKDIR /app

ENV NPM_CONFIG_UPDATE_NOTIFIER=false

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

FROM base AS deps

COPY package*.json ./

RUN npm ci

FROM deps AS build

COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src

RUN npm run prisma:generate
RUN npm run build

FROM base AS runtime

ENV NODE_ENV=production

COPY package*.json ./
COPY prisma ./prisma

RUN npm ci --omit=dev \
  && npm run prisma:generate \
  && npm cache clean --force

COPY --from=build /app/dist ./dist

USER node

EXPOSE 3333

CMD ["sh", "-c", "npm run prisma:deploy && npm start"]
