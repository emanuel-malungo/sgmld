import jwt from "jsonwebtoken";
import type { JwtPayload, SignOptions } from "jsonwebtoken";
import { ENV } from "./env.utils";

// --------------------------
// TYPES
// --------------------------

export interface TokenPayload {
	userId: string;
	name?: string;
	email?: string;
	role?: string;
	institutionId?: string;
	sessionId?: number;
	iat?: number;
	exp?: number;
}

// --------------------------
// SIGN TOKEN
// --------------------------

/**
 * Gera um token JWT
 * @param payload - Dados a serem incluídos no token
 * @param expiresIn - Tempo de expiração (ex: "15m", "7d", 3600)
 * @returns Token JWT assinado
 */
export const signToken = (
	payload: string | object | Buffer,
	expiresIn: string | number = "1h"
): string => {
	const options: SignOptions = {
		expiresIn: expiresIn as any,
		algorithm: "HS256",
	};

	return jwt.sign(payload, ENV.JWT_SECRET, options);
};

// --------------------------
// VERIFY TOKEN
// --------------------------

/**
 * Verifica e decodifica um token JWT
 * @param token - Token JWT a ser verificado
 * @returns Payload decodificado ou null se inválido
 */
export const verifyToken = (
	token: string
): JwtPayload | TokenPayload | null => {
	try {
		return jwt.verify(token, ENV.JWT_SECRET) as JwtPayload | TokenPayload;
	} catch (err) {
		return null;
	}
};

// --------------------------
// DECODE TOKEN
// --------------------------

/**
 * Decodifica um token JWT sem verificar a assinatura
 * Útil para obter informações do token expirado
 * @param token - Token JWT a ser decodificado
 * @returns Payload decodificado ou null
 */
export const decodeToken = (
	token: string
): JwtPayload | TokenPayload | null => {
	try {
		return jwt.decode(token) as JwtPayload | TokenPayload | null;
	} catch (err) {
		return null;
	}
};

// --------------------------
// TOKEN HELPERS
// --------------------------

/**
 * Verifica se um token está expirado
 * @param token - Token JWT
 * @returns true se expirado, false caso contrário
 */
export const isTokenExpired = (token: string): boolean => {
	const decoded = decodeToken(token);

	if (!decoded || typeof decoded === "string" || !decoded.exp) {
		return true;
	}

	return decoded.exp * 1000 < Date.now();
};

/**
 * Obtém o tempo restante de um token em segundos
 * @param token - Token JWT
 * @returns Tempo restante em segundos ou 0 se expirado
 */
export const getTokenTimeRemaining = (token: string): number => {
	const decoded = decodeToken(token);

	if (!decoded || typeof decoded === "string" || !decoded.exp) {
		return 0;
	}

	const remaining = decoded.exp - Math.floor(Date.now() / 1000);
	return remaining > 0 ? remaining : 0;
};
