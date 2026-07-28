# SGMLD Platform Monorepo

Enterprise monorepo structure built with **pnpm Workspaces** and **Turborepo**.

---

## 📁 Monorepo Architecture

```
sgmld/
├── apps/
│   ├── api/                 # Backend Node.js / Express / Prisma (@sgmld/api)
│   └── web/                 # Frontend React / Vite / Tailwind (@sgmld/web)
│
├── packages/
│   ├── types/               # Shared TypeScript types (@sgmld/types)
│   ├── utils/               # Shared utility helpers (@sgmld/utils)
│   └── eslint-config/       # Shared ESLint configuration (@sgmld/eslint-config)
│
├── package.json             # Monorepo root package configuration
├── pnpm-workspace.yaml      # pnpm workspace definition
├── turbo.json               # Turborepo task pipeline
├── .gitignore               # Root gitignore rules
└── README.md                # Project documentation
```

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: `>= 18.0.0`
- **pnpm**: `>= 9.0.0` (Install via `npm i -g pnpm`)

### 2. Install Dependencies
Run from the root directory:
```bash
pnpm install
```

### 3. Environment Setup
Copy the `.env.example` templates to `.env` in the required services:

```bash
# Backend (API)
cp apps/api/.env.example apps/api/.env

# Frontend (Web)
cp apps/web/.env.example apps/web/.env
```

> **IMPORTANT SECURITY NOTE**: Never commit `.env` files to git. `.env` files are ignored by git. Always populate secret values via environment variables in production (Vercel, Railway, Render, Docker, GitHub Secrets).

---

## 📜 Commands & Scripts

### Run all applications in development mode:
```bash
pnpm dev
```

### Run individual applications:
```bash
# Run only Backend (API)
pnpm --filter @sgmld/api dev

# Run only Frontend (Web)
pnpm --filter @sgmld/web dev
```

### Build all packages and applications:
```bash
pnpm build
```

### Lint across the workspace:
```bash
pnpm lint
```

---

## 🔒 Security Best Practices & Credential Rotation

If any secret (e.g., `GEMINI_API_KEY`, `EMAIL_PASS`, `JWT_SECRET`) was previously exposed in git history:

### 1. Revoke and Rotate Exposed Credentials Immediately
- **Gemini API Key**: Revoke the old key in Google AI Studio and generate a new key.
- **Email / SMTP App Password**: Revoke the app password in Google Account Security and generate a new key.
- **JWT Secret**: Generate a new strong secret (`openssl rand -base64 32`).

### 2. Remove `.env` from Git Tracking
```bash
git rm --cached apps/api/.env
git commit -m "security: remove exposed .env file from git index"
```

### 3. Clean Git History (Recommended)
Use `git-filter-repo` to strip `.env` from past commits:
```bash
pip install git-filter-repo
git filter-repo --path apps/api/.env --invert-paths
git push origin --force --all
```
