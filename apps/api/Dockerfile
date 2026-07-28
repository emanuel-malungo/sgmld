FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.0.0 --activate

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./
COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @sgmld/api prisma:generate

EXPOSE 4000
CMD ["pnpm", "--filter", "@sgmld/api", "dev"]
