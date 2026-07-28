import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useAuthStore } from '../hooks/useAuth';
import type { AuthStore } from '../types/auth.types';

// ==================================
// AUTH CONTEXT
// ==================================

const AuthContext = createContext<AuthStore | null>(null);

interface AuthProviderProps {
	children: ReactNode;
}

/**
 * Provider de autenticação
 * Envolve a aplicação e verifica autenticação ao iniciar
 */
export function AuthProvider({ children }: AuthProviderProps) {
	const store = useAuthStore();

	useEffect(() => {
		// Verificar autenticação ao montar o componente
		store.checkAuth();
	}, []);

	return (
		<AuthContext.Provider value={store}>
			{children}
		</AuthContext.Provider>
	);
}

/**
 * Hook para usar o contexto de autenticação
 */
export function useAuthContext(): AuthStore {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error('useAuthContext deve ser usado dentro de um AuthProvider');
	}

	return context;
}

export default AuthProvider;
