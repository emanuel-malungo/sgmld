import api from '../utils/api.utils';
import { toastSuccess, toastError } from '../utils/toast.utils';
import type { LoginCredentials, LoginResponse, User } from '../types/auth.types';

// ==================================
// AUTH SERVICE
// ==================================

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';

class AuthService {
	/**
	 * Realizar login
	 */
	async login(credentials: LoginCredentials): Promise<{ user: User; tokens: { accessToken: string; refreshToken: string } }> {
		try {
			const response = await api.post<LoginResponse>('/api/auth/login', credentials);

			const { user, tokens } = response.data.data;

			// Salvar tokens e usuário no localStorage
			this.setTokens(tokens.accessToken, tokens.refreshToken);
			this.setUser(user);

			toastSuccess(`Bem-vindo(a), ${user.name}!`);
			return { user, tokens };
		} catch (error: unknown) {
			// Extrair mensagem de erro da resposta da API
			if (error && typeof error === 'object' && 'response' in error) {
				const axiosError = error as { response?: { data?: { message?: string }; status?: number } };
				const message = axiosError.response?.data?.message;
				const status = axiosError.response?.status;

				if (status === 401) {
					const errorMsg = message || 'Email ou senha incorretos.';
					toastError(errorMsg);
					throw new Error(errorMsg);
				}
				if (status === 400) {
					const errorMsg = message || 'Dados inválidos. Verifique as informações.';
					toastError(errorMsg);
					throw new Error(errorMsg);
				}
				const errorMsg = message || 'Erro ao fazer login. Tente novamente.';
				toastError(errorMsg);
				throw new Error(errorMsg);
			}
			const errorMsg = 'Erro de conexão. Verifique sua internet.';
			toastError(errorMsg);
			throw new Error(errorMsg);
		}
	}

	/**
	 * Realizar logout
	 */
	logout(): void {
		localStorage.removeItem(TOKEN_KEY);
		localStorage.removeItem(REFRESH_TOKEN_KEY);
		localStorage.removeItem(USER_KEY);
		toastSuccess('Logout realizado com sucesso');
	}

	/**
	 * Buscar dados do usuário autenticado
	 */
	async getMe(): Promise<User | null> {
		try {
			const response = await api.get('/api/auth/me');
			return response.data.data;
		} catch {
			return null;
		}
	}

	/**
	 * Obter token de acesso
	 */
	getAccessToken(): string | null {
		return localStorage.getItem(TOKEN_KEY);
	}

	/**
	 * Obter refresh token
	 */
	getRefreshToken(): string | null {
		return localStorage.getItem(REFRESH_TOKEN_KEY);
	}

	/**
	 * Salvar tokens no localStorage
	 */
	setTokens(accessToken: string, refreshToken: string): void {
		localStorage.setItem(TOKEN_KEY, accessToken);
		localStorage.removeItem(REFRESH_TOKEN_KEY);
		localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
	}

	/**
	 * Obter usuário do localStorage
	 */
	getStoredUser(): User | null {
		const userStr = localStorage.getItem(USER_KEY);
		if (!userStr) return null;

		try {
			return JSON.parse(userStr) as User;
		} catch {
			return null;
		}
	}

	/**
	 * Salvar usuário no localStorage
	 */
	setUser(user: User): void {
		localStorage.setItem(USER_KEY, JSON.stringify(user));
	}

	/**
	 * Verificar se usuário está autenticado
	 */
	isAuthenticated(): boolean {
		return !!this.getAccessToken();
	}
}

export const authService = new AuthService();
export default authService;
