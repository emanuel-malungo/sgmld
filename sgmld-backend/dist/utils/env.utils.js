"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENV = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// ======= Validação de Variáveis Críticas =======
const validateEnv = () => {
    // Validar JWT_SECRET em produção
    if (process.env.NODE_ENV === 'production') {
        if (!process.env.JWT_SECRET) {
            throw new Error('❌ ERRO CRÍTICO: JWT_SECRET não definido! Configure em .env');
        }
        if (process.env.JWT_SECRET.length < 32) {
            throw new Error('❌ ERRO CRÍTICO: JWT_SECRET deve ter pelo menos 32 caracteres');
        }
        if (!process.env.JWT_REFRESH_SECRET) {
            throw new Error('❌ ERRO CRÍTICO: JWT_REFRESH_SECRET não definido! Configure em .env');
        }
        if (process.env.JWT_REFRESH_SECRET.length < 32) {
            throw new Error('❌ ERRO CRÍTICO: JWT_REFRESH_SECRET deve ter pelo menos 32 caracteres');
        }
    }
    // Validar DATABASE em qualquer ambiente
    if (!process.env.DATABASE_HOST || !process.env.DATABASE_USER || !process.env.DATABASE_NAME) {
        throw new Error('❌ ERRO: Variáveis de banco de dados (DATABASE_HOST, DATABASE_USER, DATABASE_NAME) são obrigatórias');
    }
};
// Executar validação
validateEnv();
exports.ENV = {
    // ======= Database Configuration =======
    DATABASE_HOST: process.env.DATABASE_HOST,
    DATABASE_USER: process.env.DATABASE_USER,
    DATABASE_PASSWORD: process.env.DATABASE_PASSWORD,
    DATABASE_NAME: process.env.DATABASE_NAME,
    DATABASE_PORT: process.env.DATABASE_PORT,
    // ======= Server Configuration =======
    SERVER_PORT: process.env.SERVER_PORT,
    // ======= JWT Configuration =======
    JWT_SECRET: process.env.JWT_SECRET || (process.env.NODE_ENV === 'development' ? 'dev_secret_key_min_32_characters_long' : ''),
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || (process.env.NODE_ENV === 'development' ? 'dev_refresh_secret_key_min_32_char' : ''),
    JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    // ======= Bcrypt Configuration =======
    BCRYPT_SALT_ROUNDS: process.env.BCRYPT_SALT_ROUNDS,
    // ======= CORS Configuration =======
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    // ======= Email Configuration =======
    EMAIL_HOST: process.env.EMAIL_HOST || "smtp.gmail.com",
    EMAIL_PORT: Number(process.env.EMAIL_PORT) || 587,
    EMAIL_USER: process.env.EMAIL_USER || "",
    EMAIL_PASS: process.env.EMAIL_PASS || "",
    EMAIL_FROM: process.env.EMAIL_FROM || "noreply@kumbo.com",
    // ======= Frontend Configuration =======
    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
    // ======= Redis Configuration =======
    REDIS_HOST: process.env.REDIS_HOST || "localhost",
    REDIS_PORT: Number(process.env.REDIS_PORT) || 6379,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD || "",
    REDIS_DB: Number(process.env.REDIS_DB) || 0,
    // ======= Rate Limiting Configuration =======
    RATE_LIMIT_WINDOW: process.env.RATE_LIMIT_WINDOW || "60",
    RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX || "100",
    // ======= Session & Security Configuration =======
    SESSION_TIMEOUT_MINUTES: process.env.SESSION_TIMEOUT_MINUTES || "60",
    MAX_LOGIN_ATTEMPTS: process.env.MAX_LOGIN_ATTEMPTS || "5",
    LOCKOUT_DURATION_MINUTES: process.env.LOCKOUT_DURATION_MINUTES || "15",
    // ======= Gemini AI Configuration =======
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
    GEMINI_PROJECT_ID: process.env.GEMINI_PROJECT_ID || "projects/396163771064",
    GEMINI_PROJECT_NUMBER: process.env.GEMINI_PROJECT_NUMBER || "396163771064",
    GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-pro",
};
