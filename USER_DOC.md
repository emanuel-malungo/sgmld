# USER_DOC.md — Manual do Utilizador e Administrador (SGMLD)

Este documento fornece instruções claras e acessíveis para administradores e utilizadores finais operarem, monitorizarem e gerirem os serviços do sistema **SGMLD** (Sistema de Gestão de Material de Leitura e Didático).

---

## 📋 1. Visão Geral dos Serviços da Plataforma

O sistema SGMLD é uma solução enterprise modular composta pelos seguintes serviços integrados:

| Serviço | Descrição | Tecnologia | Porta / Endereço Padrão |
| :--- | :--- | :--- | :--- |
| **Frontend Web** | Interface gráfica interativa para utilizadores e gestores. | React 19 + Vite + TailwindCSS | `http://localhost:5173` |
| **Backend API** | Servidor de aplicação com regras de negócio e rotas REST. | Node.js + Express 5 + TypeScript | `http://localhost:4000` |
| **Banco de Dados** | Armazenamento relacional de dados (Instituições, Lotes, Stock). | SQLite / MariaDB via Prisma ORM | Ficheiro `apps/api/prisma/dev.db` |
| **Integração IA** | Serviço inteligente de assistência e análise documental. | Google Gemini AI SDK | Integrado na API |
| **Serviço de Email** | Notificações e alertas por e-mail. | Nodemailer / SMTP | Integrado na API |

---

## 🚀 2. Como Iniciar e Parar o Projeto

### Opção A: Usando a CLI do pnpm (Recomendado para Execução Local)

1. **Iniciar todos os serviços**:
   ```bash
   pnpm dev
   ```
   *Isto iniciará o frontend e a API em paralelo através do Turborepo.*

2. **Parar a execução**:
   No terminal onde o comando está a correr, prima `CTRL + C`.

---

### Opção B: Usando Docker Compose (Recomendado para Ambientes Isolados)

1. **Iniciar os serviços**:
   ```bash
   make up
   # ou: docker compose up -d
   ```

2. **Parar os serviços**:
   ```bash
   make down
   # ou: docker compose down
   ```

---

### Opção C: Usando o Script Portável (Windows / Batch)

1. **Iniciar**:
   Faça duplo clique em `start-project-portable.bat` ou execute no terminal:
   ```cmd
   start-project-portable.bat
   ```
2. **Parar**:
   Feche as janelas de comando abertas pelo script.

---

## 🌐 3. Acesso à Aplicação Web e Painel Administrativo

Após iniciar o sistema, os serviços ficam acessíveis nos seguintes endereços:

- **Plataforma Web (Interface do Utilizador)**:
  👉 [http://localhost:5173](http://localhost:5173)
  - Acesso à gestão de lotes, requisições, mapa de distribuição e alertas.

- **API Backend & Endpoints Administrativos**:
  👉 [http://localhost:4000](http://localhost:4000)
  - Endpoint de Teste/Healthcheck: `http://localhost:4000/api/health` (se configurado) ou rotas de verificação `/api/...`

---

## 🔐 4. Localização e Gestão de Credenciais

### Onde estão os ficheiros de configuração?
As variáveis de ambiente e credenciais são geridas através de ficheiros `.env` isolados por serviço:

- **Modelo do Backend**: `apps/api/.env.example`
- **Ficheiro Ativo do Backend**: `apps/api/.env` (não enviado para o repositório Git)
- **Modelo do Frontend**: `apps/web/.env.example`
- **Ficheiro Ativo do Frontend**: `apps/web/.env` (não enviado para o repositório Git)

### Como configurar as credenciais pela primeira vez:
1. Copie o modelo `.env.example` para `.env`:
   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```
2. Edite os ficheiros `.env` com um editor de texto e preencha as suas credenciais reais:
   - `DATABASE_URL`: String de ligação à base de dados.
   - `JWT_SECRET`: Chave secreta de encriptação dos tokens de acesso.
   - `EMAIL_USER` / `EMAIL_PASS`: Credenciais do servidor SMTP para envio de emails.
   - `GEMINI_API_KEY`: Chave da API do Google Gemini para funcionalidades de IA.

> ⚠️ **AVISO DE SEGURANÇA**: Nunca partilhe ou envie ficheiros `.env` reais para o repositório público do GitHub.

---

## ✅ 5. Verificação do Estado dos Serviços (Healthcheck)

Para confirmar que todos os serviços estão a funcionar corretamente:

### Verificação Rápida via Comando (Make):
```bash
make status
```

### Verificação Manual dos Serviços:
1. **Frontend (Vite)**:
   Abra `http://localhost:5173` no navegador. A página inicial do SGMLD deve carregar sem erros no ecran.
2. **Backend (Express API)**:
   Abra um terminal e faça um pedido HTTP:
   ```bash
   curl http://localhost:4000/
   ```
3. **Base de Dados (Prisma)**:
   Para verificar o estado e visualizar os dados na base de dados SQLite/MariaDB:
   ```bash
   pnpm --filter @sgmld/api prisma studio
   ```
   *Isto abrirá a interface visual do Prisma Studio em `http://localhost:5555`.*
