.PHONY: help install dev build clean test up down status logs prisma-generate prisma-migrate

help:
	@echo "SGMLD Monorepo Management Commands:"
	@echo "  make install         - Install dependencies across all workspace packages"
	@echo "  make dev             - Start all applications in development mode"
	@echo "  make build           - Build all packages and applications"
	@echo "  make clean           - Remove build artifacts and node_modules"
	@echo "  make prisma-generate - Generate Prisma client models"
	@echo "  make prisma-migrate  - Run Prisma database migrations"
	@echo "  make up              - Start services using Docker Compose"
	@echo "  make down            - Stop Docker Compose services"
	@echo "  make status          - Check health and status of services"

install:
	pnpm install

dev:
	pnpm dev

build:
	pnpm build

clean:
	pnpm clean || rm -rf node_modules apps/*/.turbo apps/*/dist packages/*/.turbo packages/*/dist

prisma-generate:
	pnpm --filter @sgmld/api prisma:generate

prisma-migrate:
	pnpm --filter @sgmld/api prisma:migrate

up:
	docker compose up -d --build

down:
	docker compose down

status:
	@echo "--- Process Status ---"
	@ps aux | grep -E "vite|ts-node|turbo" | grep -v grep || echo "No local processes running."
	@echo "--- Docker Containers ---"
	@docker compose ps 2>/dev/null || echo "Docker Compose not running."

logs:
	docker compose logs -f
