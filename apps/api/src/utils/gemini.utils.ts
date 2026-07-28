/**
 * GEMINI AI INTEGRATION
 * Serviço para geração de imagens e conteúdo com Google Gemini
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { ENV } from "./env.utils";
import fs from "fs";
import path from "path";

// Inicializar Gemini AI
const genAI = new GoogleGenerativeAI(ENV.GEMINI_API_KEY);

