"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.safeDel = exports.safeSet = exports.safeGet = exports.connectRedis = exports.isRedisConnected = exports.redis = void 0;
const ioredis_1 = require("ioredis");
const env_utils_1 = require("./env.utils");
// --------------------------
// REDIS CLIENT
// --------------------------
const redisConfig = {
    host: env_utils_1.ENV.REDIS_HOST,
    port: env_utils_1.ENV.REDIS_PORT,
    password: env_utils_1.ENV.REDIS_PASSWORD || undefined,
    db: env_utils_1.ENV.REDIS_DB,
    maxRetriesPerRequest: 0, // Não retentar em caso de falha
    retryStrategy: () => null, // Desabilitar reconexão automática
    lazyConnect: true, // Não conecta automaticamente
    enableOfflineQueue: false, // Não enfileirar comandos quando offline
};
exports.redis = new ioredis_1.Redis(redisConfig);
// --------------------------
// EVENT HANDLERS
// --------------------------
let isConnected = false;
exports.redis.on("connect", () => {
    isConnected = true;
    console.log("✅ Redis conectado com sucesso");
});
exports.redis.on("error", () => {
    // Silenciar erros - já tratamos no connectRedis
});
exports.redis.on("close", () => {
    isConnected = false;
});
// --------------------------
// HELPER FUNCTIONS
// --------------------------
/**
 * Verifica se o Redis está conectado
 */
const isRedisConnected = () => {
    return exports.redis.status === "ready";
};
exports.isRedisConnected = isRedisConnected;
/**
 * Tenta conectar ao Redis (usado na inicialização)
 */
const connectRedis = async () => {
    try {
        await exports.redis.connect();
        return true;
    }
    catch (error) {
        // Silencioso - Redis é opcional
        return false;
    }
};
exports.connectRedis = connectRedis;
/**
 * Safe get - retorna null se Redis não estiver disponível
 */
const safeGet = async (key) => {
    if (!(0, exports.isRedisConnected)())
        return null;
    try {
        return await exports.redis.get(key);
    }
    catch {
        return null;
    }
};
exports.safeGet = safeGet;
/**
 * Safe set - ignora se Redis não estiver disponível
 */
const safeSet = async (key, value, expiryMode, time) => {
    if (!(0, exports.isRedisConnected)())
        return false;
    try {
        if (expiryMode && time) {
            if (expiryMode === "EX") {
                await exports.redis.set(key, value, "EX", time);
            }
            else {
                await exports.redis.set(key, value, "PX", time);
            }
        }
        else {
            await exports.redis.set(key, value);
        }
        return true;
    }
    catch {
        return false;
    }
};
exports.safeSet = safeSet;
/**
 * Safe del - ignora se Redis não estiver disponível
 */
const safeDel = async (key) => {
    if (!(0, exports.isRedisConnected)())
        return false;
    try {
        await exports.redis.del(key);
        return true;
    }
    catch {
        return false;
    }
};
exports.safeDel = safeDel;
