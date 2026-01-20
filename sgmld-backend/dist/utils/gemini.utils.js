"use strict";
/**
 * GEMINI AI INTEGRATION
 * Serviço para geração de imagens e conteúdo com Google Gemini
 */
Object.defineProperty(exports, "__esModule", { value: true });
const generative_ai_1 = require("@google/generative-ai");
const env_utils_1 = require("./env.utils");
// Inicializar Gemini AI
const genAI = new generative_ai_1.GoogleGenerativeAI(env_utils_1.ENV.GEMINI_API_KEY);
