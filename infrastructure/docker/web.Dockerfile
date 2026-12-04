FROM node:22-alpine AS base
ENV TURBO_TELEMETRY_DISABLED=1
RUN npm install --global pnpm@12.26.0 turbo@2.11.13
WORKDIR /repo

FROM base AS pruner
COPY . .
RUN turbo prune @hagalecrm/web --docker

FROM base AS builder
ARG VITE_API_URL
ARG VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
COPY --from=pruner /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN turbo run build --filter=@hagalecrm/web

FROM caddy:2-alpine AS runner
ENV PORT=8080
COPY infrastructure/docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /repo/apps/web/dist /srv
EXPOSE 8080
