import { Redis } from "ioredis";
import { ENV } from "./env.utils";

// --------------------------
// REDIS CLIENT
// --------------------------

const redisConfig = {
	host: ENV.REDIS_HOST,
	port: ENV.REDIS_PORT,
	password: ENV.REDIS_PASSWORD || undefined,
	db: ENV.REDIS_DB,
	maxRetriesPerRequest: 0, // Não retentar em caso de falha
	retryStrategy: () => null, // Desabilitar reconexão automática
	lazyConnect: true, // Não conecta automaticamente
	enableOfflineQueue: false, // Não enfileirar comandos quando offline
};

export const redis = new Redis(redisConfig);

// --------------------------
// EVENT HANDLERS
// --------------------------

let isConnected = false;

redis.on("connect", () => {
	isConnected = true;
	console.log("✅ Redis conectado com sucesso");
});

redis.on("error", () => {
	// Silenciar erros - já tratamos no connectRedis
});

redis.on("close", () => {
	isConnected = false;
});

// --------------------------
// HELPER FUNCTIONS
// --------------------------

/**
 * Verifica se o Redis está conectado
 */
export const isRedisConnected = (): boolean => {
	return redis.status === "ready";
};

/**
 * Tenta conectar ao Redis (usado na inicialização)
 */
export const connectRedis = async (): Promise<boolean> => {
	try {
		await redis.connect();
		return true;
	} catch (error) {
		// Silencioso - Redis é opcional
		return false;
	}
};

/**
 * Safe get - retorna null se Redis não estiver disponível
 */
export const safeGet = async (key: string): Promise<string | null> => {
	if (!isRedisConnected()) return null;
	try {
		return await redis.get(key);
	} catch {
		return null;
	}
};

/**
 * Safe set - ignora se Redis não estiver disponível
 */
export const safeSet = async (
	key: string,
	value: string,
	expiryMode?: "EX" | "PX",
	time?: number
): Promise<boolean> => {
	if (!isRedisConnected()) return false;
	try {
		if (expiryMode && time) {
			if (expiryMode === "EX") {
				await redis.set(key, value, "EX", time);
			} else {
				await redis.set(key, value, "PX", time);
			}
		} else {
			await redis.set(key, value);
		}
		return true;
	} catch {
		return false;
	}
};

/**
 * Safe del - ignora se Redis não estiver disponível
 */
/**
 * Safe del - ignora se Redis não estiver disponível
 */
export const safeDel = async (...keys: string[]): Promise<boolean> => {
	if (!isRedisConnected() || keys.length === 0) return false;
	try {
		await redis.del(...keys);
		return true;
	} catch {
		return false;
	}
};

/**
 * Safe keys - retorna array vazio se Redis não estiver disponível
 */
export const safeKeys = async (pattern: string): Promise<string[]> => {
	if (!isRedisConnected()) return [];
	try {
		return await redis.keys(pattern);
	} catch {
		return [];
	}
};

/**
 * Safe setex - ignora se Redis não estiver disponível
 */
export const safeSetex = async (key: string, seconds: number, value: string): Promise<boolean> => {
	if (!isRedisConnected()) return false;
	try {
		await redis.setex(key, seconds, value);
		return true;
	} catch {
		return false;
	}
};

