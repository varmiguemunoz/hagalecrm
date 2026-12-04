FROM node:22-alpine AS base
ENV TURBO_TELEMETRY_DISABLED=1
RUN npm install --global pnpm@12.26.0 turbo@2.11.13
WORKDIR /repo

FROM base AS pruner
COPY . .
RUN turbo prune @hagalecrm/api --docker

FROM base AS builder
COPY --from=pruner /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN turbo run build --filter=@hagalecrm/api
RUN pnpm --filter @hagalecrm/api deploy --prod /app

FROM node:22-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder --chown=node:node /app .
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
