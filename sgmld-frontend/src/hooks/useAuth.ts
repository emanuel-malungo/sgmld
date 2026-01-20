import { create } from 'zustand';
import { authService } from '../services/auth.service';
import type { AuthStore, LoginCredentials, User } from '../types/auth.types';

// ==================================
// AUTH STORE (ZUSTAND)
// ==================================

export const useAuthStore = create<AuthStore>((set) => ({
	// Estado inicial
	user: authService.getStoredUser(),
	isAuthenticated: authService.isAuthenticated(),
	isLoading: false,

	// Ações
	login: async (credentials: LoginCredentials) => {
		set({ isLoading: true });

		try {
			const { user } = await authService.login(credentials);

			set({
				user,
				isAuthenticated: true,
				isLoading: false,
			});
		} catch (error) {
			set({ isLoading: false });
			throw error;
		}
	},

	logout: () => {
		authService.logout();
		set({
			user: null,
			isAuthenticated: false,
		});
	},

	checkAuth: async () => {
		if (!authService.isAuthenticated()) {
			set({ user: null, isAuthenticated: false });
			return;
		}

		set({ isLoading: true });

		try {
			const userData = await authService.getMe();

			if (userData) {
				set({
					user: authService.getStoredUser(),
					isAuthenticated: true,
					isLoading: false,
				});
			} else {
				authService.logout();
				set({
					user: null,
					isAuthenticated: false,
					isLoading: false,
				});
			}
		} catch {
			authService.logout();
			set({
				user: null,
				isAuthenticated: false,
				isLoading: false,
			});
		}
	},

	setUser: (user: User | null) => {
		set({ user, isAuthenticated: !!user });
	},

	setLoading: (isLoading: boolean) => {
		set({ isLoading });
	},
}));

// ==================================
// HOOK HELPER
// ==================================

/**
 * Hook para acessar dados de autenticação
 */
export const useAuth = () => {
	const user = useAuthStore((state) => state.user);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const isLoading = useAuthStore((state) => state.isLoading);
	const login = useAuthStore((state) => state.login);
	const logout = useAuthStore((state) => state.logout);
	const checkAuth = useAuthStore((state) => state.checkAuth);

	return {
		user,
		isAuthenticated,
		isLoading,
		login,
		logout,
		checkAuth,
	};
};

export default useAuth;
