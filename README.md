# 📚 SGMLD — Sistema de Gestão de Material de Leitura e Didático

> **Plataforma Enterprise Monorepo** para gestão, rastreamento e distribuição de materiais didáticos e de leitura entre Ministério, Províncias, Municípios e Escolas.

---

## 📖 Documentação Adicional Obrigatoria

Para guias completos organizados por perfil de acesso, consulte as nossas documentações dedicadas:

- 👤 **[USER_DOC.md](file:///home/emalungo/Videos/sgmld/USER_DOC.md)** — **Manual do Utilizador e Administrador**: Explica a arquitetura de serviços, como iniciar/parar a plataforma, aceder aos painéis administrativos, gerir credenciais e verificar a integridade da aplicação.
- 💻 **[DEV_DOC.md](file:///home/emalungo/Videos/sgmld/DEV_DOC.md)** — **Manual do Desenvolvedor**: Instalação do zero, orquestração com Docker Compose & Makefile, comandos pnpm, esquema Prisma e arquitetura de persistência de dados.

---

## 🏛️ Arquitetura do Monorepo (pnpm Workspaces + Turborepo)

```
sgmld/
├── 📄 USER_DOC.md            # Manual do Utilizador & Administrador
├── 📄 DEV_DOC.md             # Manual do Desenvolvedor
├── 📄 Makefile               # Comandos de automação (make dev, make up, etc.)
├── 📄 docker-compose.yml     # Orquestração de contentores Docker
├── 📄 package.json           # Configuração raiz do monorepo (private: true)
├── 📄 pnpm-workspace.yaml    # Definição dos pacotes workspace pnpm
├── 📄 turbo.json             # Pipeline de tarefas paralelas do Turborepo
│
├── 📂 apps/
│   ├── 🌐 web/               # Frontend React 19 + Vite + TailwindCSS (@sgmld/web)
│   └── ⚙️ api/               # Backend Node.js + Express + Prisma ORM (@sgmld/api)
│
└── 📂 packages/
    ├── 📦 types/             # Tipos TypeScript compartilhados (@sgmld/types)
    ├── 📦 utils/             # Funções utilitárias compartilhadas (@sgmld/utils)
    └── 📦 eslint-config/     # Configurações de Linting compartilhadas (@sgmld/eslint-config)
```

---

## 🛠️ Tecnologias Utilizadas

### Core & Monorepo
- **Gerenciador de Pacotes**: [pnpm](https://pnpm.io/) (`>= 10.0.0`)
- **Build System**: [Turborepo](https://turbo.build/)
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)

### Frontend (`apps/web`)
- **Framework**: React 19 + Vite 7
- **Estilização**: TailwindCSS
- **Estado & Data Fetching**: React Query, Zustand, React Hook Form, Zod

### Backend (`apps/api`)
- **Runtime**: Node.js + Express 5
- **ORM & DB**: Prisma ORM 7 (SQLite / MariaDB / PostgreSQL)
- **Segurança**: JWT Auth, Bcrypt, Helmet, Express Rate Limit
- **Serviços Externos**: Google Gemini AI, Nodemailer (SMTP)

---

## 🚀 Inicio Rápido

### 1. Clonar e Instalar Dependências
```bash
git clone <repository-url>
cd sgmld
pnpm install
```

### 2. Configurar Variáveis de Ambiente
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### 3. Iniciar o Ambiente de Desenvolvimento
```bash
pnpm dev
# ou usando Make:
make dev
```

Aceda à interface web em [http://localhost:5173](http://localhost:5173) e ao backend em [http://localhost:4000](http://localhost:4000).

---

## 🔒 Segurança e Gestão de Segredos

- **Ficheiros `.env`**: Nunca comite ficheiros `.env` com segredos reais no repositório. Ficheiros `.env` estão incluídos no `.gitignore`.
- **Rotação de Chaves**: Em caso de exposição acidental de credenciais no Git, consulte o procedimento de rotação e limpeza com `git-filter-repo` detalhado no [USER_DOC.md](file:///home/emalungo/Videos/sgmld/USER_DOC.md) e [DEV_DOC.md](file:///home/emalungo/Videos/sgmld/DEV_DOC.md).

---

## 📄 Licença

Este projeto está licenciado sob a licença ISC.
