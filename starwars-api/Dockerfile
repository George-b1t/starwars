FROM node:20-alpine AS base
WORKDIR /usr/src/app

FROM base AS deps
COPY package*.json ./
RUN npm ci

FROM base AS build
WORKDIR /usr/src/app
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS prod-deps
WORKDIR /usr/src/app
COPY --from=deps /usr/src/app/node_modules ./node_modules
RUN npm prune --omit=dev

FROM node:20-alpine AS runner
WORKDIR /usr/src/app

COPY package*.json ./
COPY --from=prod-deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist

EXPOSE 8000

CMD ["node", "dist/main.js"]
