"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTokenTimeRemaining = exports.isTokenExpired = exports.decodeToken = exports.verifyToken = exports.signToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_utils_1 = require("./env.utils");
// --------------------------
// SIGN TOKEN
// --------------------------
/**
 * Gera um token JWT
 * @param payload - Dados a serem incluídos no token
 * @param expiresIn - Tempo de expiração (ex: "15m", "7d", 3600)
 * @returns Token JWT assinado
 */
const signToken = (payload, expiresIn = "1h") => {
    const options = {
        expiresIn: expiresIn,
        algorithm: "HS256",
    };
    return jsonwebtoken_1.default.sign(payload, env_utils_1.ENV.JWT_SECRET, options);
};
exports.signToken = signToken;
// --------------------------
// VERIFY TOKEN
// --------------------------
/**
 * Verifica e decodifica um token JWT
 * @param token - Token JWT a ser verificado
 * @returns Payload decodificado ou null se inválido
 */
const verifyToken = (token) => {
    try {
        return jsonwebtoken_1.default.verify(token, env_utils_1.ENV.JWT_SECRET);
    }
    catch (err) {
        return null;
    }
};
exports.verifyToken = verifyToken;
// --------------------------
// DECODE TOKEN
// --------------------------
/**
 * Decodifica um token JWT sem verificar a assinatura
 * Útil para obter informações do token expirado
 * @param token - Token JWT a ser decodificado
 * @returns Payload decodificado ou null
 */
const decodeToken = (token) => {
    try {
        return jsonwebtoken_1.default.decode(token);
    }
    catch (err) {
        return null;
    }
};
exports.decodeToken = decodeToken;
// --------------------------
// TOKEN HELPERS
// --------------------------
/**
 * Verifica se um token está expirado
 * @param token - Token JWT
 * @returns true se expirado, false caso contrário
 */
const isTokenExpired = (token) => {
    const decoded = (0, exports.decodeToken)(token);
    if (!decoded || typeof decoded === "string" || !decoded.exp) {
        return true;
    }
    return decoded.exp * 1000 < Date.now();
};
exports.isTokenExpired = isTokenExpired;
/**
 * Obtém o tempo restante de um token em segundos
 * @param token - Token JWT
 * @returns Tempo restante em segundos ou 0 se expirado
 */
const getTokenTimeRemaining = (token) => {
    const decoded = (0, exports.decodeToken)(token);
    if (!decoded || typeof decoded === "string" || !decoded.exp) {
        return 0;
    }
    const remaining = decoded.exp - Math.floor(Date.now() / 1000);
    return remaining > 0 ? remaining : 0;
};
exports.getTokenTimeRemaining = getTokenTimeRemaining;
