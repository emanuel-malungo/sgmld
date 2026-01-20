// ==================================
// AUTH TYPES
// ==================================

/**
 * Tipos de instituição no sistema
 */
export type InstitutionType = 'MINISTRY' | 'PROVINCIAL' | 'MUNICIPAL' | 'SCHOOL';

/**
 * Dados da instituição do usuário
 */
export interface Institution {
	id: string;
	name: string;
	type: InstitutionType;
}

/**
 * Dados do usuário autenticado
 */
export interface User {
	id: string;
	name: string;
	email: string;
	institution: Institution;
}

/**
 * Credenciais de login
 */
export interface LoginCredentials {
	email: string;
	password: string;
}

/**
 * Tokens de autenticação
 */
export interface AuthTokens {
	accessToken: string;
	refreshToken: string;
}

/**
 * Resposta da API de login
 */
export interface LoginResponse {
	status: 'success' | 'error';
	message: string;
	data: {
		user: User;
		tokens: AuthTokens;
	};
}

/**
 * Resposta da API /me
 */
export interface MeResponse {
	status: 'success' | 'error';
	data: {
		userId: string;
		email: string;
		role: string;
		institutionId: string;
	};
}

/**
 * Resposta de erro da API
 */
export interface AuthErrorResponse {
	status: 'error';
	message: string;
	errors?: Array<{
		path: string[];
		message: string;
	}>;
}

/**
 * Estado do store de autenticação
 */
export interface AuthState {
	user: User | null;
	isAuthenticated: boolean;
	isLoading: boolean;
}

/**
 * Ações do store de autenticação
 */
export interface AuthActions {
	login: (credentials: LoginCredentials) => Promise<void>;
	logout: () => void;
	checkAuth: () => Promise<void>;
	setUser: (user: User | null) => void;
	setLoading: (loading: boolean) => void;
}

/**
 * Store completo de autenticação
 */
export type AuthStore = AuthState & AuthActions;
