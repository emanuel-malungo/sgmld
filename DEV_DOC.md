# DEV_DOC.md — Documentação do Desenvolvedor (SGMLD Monorepo)

Este documento fornece as instruções técnicas necessárias para desenvolvedores configurarem o ambiente do zero, construírem, executarem e gerenciarem a arquitetura monorepo do **SGMLD**.

---

## 🛠️ 1. Configuração do Ambiente do Zero (Environment Setup)

### Requisitos Prévios
- **Node.js**: `v18.0.0` ou superior (Recomendado Node 20 LTS)
- **Package Manager**: `pnpm` (Versão `>= 9.0.0` ou `10.0.0`)
  - Instalar pnpm globalmente: `npm install -g pnpm`
- **Docker & Docker Compose**: (Opcional, para execução em contentores)
- **Make**: (Opcional, para atalhos de automação)

---

### Passo a Passo de Inicialização

#### 1. Clonar o Repositório e Acessar o Diretório
```bash
git clone <repository-url>
cd sgmld
```

#### 2. Instalar Dependências do Monorepo
Na raiz do repositório, execute o `pnpm install`. O pnpm utilizará o `pnpm-workspace.yaml` para resolver as dependências entre os workspaces internos (`@sgmld/api`, `@sgmld/web`, `@sgmld/types`, `@sgmld/utils`, `@sgmld/eslint-config`):
```bash
pnpm install
```

#### 3. Configuração dos Ficheiros de Variáveis de Ambiente e Segredos
Crie os ficheiros locais `.env` a partir dos modelos `.env.example`:

```bash
# Na raiz
cp .env.example .env

# No backend
cp apps/api/.env.example apps/api/.env

# No frontend
cp apps/web/.env.example apps/web/.env
```

#### 4. Gerar o Cliente do Prisma ORM
Execute a geração do Prisma Client para compilar os modelos TypeScript:
```bash
pnpm --filter @sgmld/api prisma:generate
# ou via Make:
make prisma-generate
```

---

## 🚀 2. Compilação e Lançamento (Build & Launch)

### Opção A: Execução via CLI do Monorepo (Desenvolvimento Ativo)

Para rodar todos os serviços com suporte a Hot Reload (HMR):
```bash
pnpm dev
# ou: make dev
```

Para fazer o build de produção de todos os pacotes e aplicações:
```bash
pnpm build
# ou: make build
```

---

### Opção B: Execução via Makefile e Docker Compose

O projeto dispõe de orquestração via **Docker Compose** e atalhos parametrizados no **Makefile**:

```bash
# Construir as imagens Docker e iniciar os contentores em background
make up

# Visualizar logs em tempo real
make logs

# Parar e remover os contentores
make down
```

---

## ⚙️ 3. Comandos Úteis para Gestão de Contentores, Processos e Pacotes

| Operação | Comando Makefile | Comando Equivalente CLI / pnpm |
| :--- | :--- | :--- |
| **Instalar Dependências** | `make install` | `pnpm install` |
| **Iniciar em Modo Dev** | `make dev` | `pnpm dev` |
| **Build de Produção** | `make build` | `pnpm build` |
| **Gerar Prisma Client** | `make prisma-generate` | `pnpm --filter @sgmld/api prisma:generate` |
| **Rodar Migrações DB** | `make prisma-migrate` | `pnpm --filter @sgmld/api prisma:migrate` |
| **Subir Contentores Docker**| `make up` | `docker compose up -d --build` |
| **Parar Contentores Docker**| `make down` | `docker compose down` |
| **Verificar Estado/Status** | `make status` | `make status` |
| **Limpar Artefactos/Cache** | `make clean` | `pnpm clean` |

---

## 💾 4. Persistência de Dados e Armazenamento

### Onde os Dados do Projeto São Guardados?

1. **Base de Dados Relacional (SQLite por Padrão)**:
   - **Localização**: [apps/api/prisma/dev.db](file:///home/emalungo/Videos/sgmld/apps/api/prisma/dev.db)
   - **Esquema Prisma**: [apps/api/prisma/schema.prisma](file:///home/emalungo/Videos/sgmld/apps/api/prisma/schema.prisma)
   - **Histórico de Migrações**: [apps/api/prisma/migrations/](file:///home/emalungo/Videos/sgmld/apps/api/prisma/migrations)

2. **Dados Iniciais (Seed Data)**:
   - **Ficheiro de Seeding**: [apps/api/prisma/seed.ts](file:///home/emalungo/Videos/sgmld/apps/api/prisma/seed.ts)
   - Para popular a base de dados do zero:
     ```bash
     pnpm --filter @sgmld/api exec prisma db seed
     ```

3. **Persistência em Ambientes Docker**:
   - O ficheiro [docker-compose.yml](file:///home/emalungo/Videos/sgmld/docker-compose.yml) monta volumes bind para a diretoria `apps/api`, garantindo que o ficheiro da base de dados e os ficheiros enviados persistam no host entre reinicializações de contentores.
