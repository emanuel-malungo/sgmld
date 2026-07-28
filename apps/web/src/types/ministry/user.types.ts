import type { InstitutionType } from '../auth.types';

// ==================================
// USER TYPES
// ==================================

/**
 * Instituição resumida do usuário
 */
export interface UserInstitution {
	name: string;
	type: InstitutionType;
}

/**
 * Usuário do sistema
 */
export interface User {
	id: string;
	name: string;
	email: string;
	active?: boolean;
	institutionId: string;
	institution: UserInstitution;
	createdAt: string;
}

/**
 * Metadados de paginação
 */
export interface PaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

/**
 * Resposta paginada de usuários
 */
export interface UsersListResponse {
	status: 'success' | 'error';
	data: User[];
	meta: PaginationMeta;
}

/**
 * Resposta de usuário único
 */
export interface UserResponse {
	status: 'success' | 'error';
	data: User;
}

/**
 * Resposta de mensagem simples
 */
export interface MessageResponse {
	status: 'success' | 'error';
	message: string;
}

/**
 * Parâmetros de listagem
 */
export interface UsersListParams {
	page?: number;
	limit?: number;
	search?: string;
}

/**
 * Dados para criar usuário
 */
export interface CreateUserData {
	name: string;
	email: string;
	institutionId: string;
	role?: string;
}

/**
 * Dados para atualizar usuário
 */
export interface UpdateUserData {
	name?: string;
	email?: string;
	institutionId?: string;
}

/**
 * Dados para alterar senha
 */
export interface ChangePasswordData {
	password: string;
}

/**
 * Dados para alterar status
 */
export interface ChangeStatusData {
	active: boolean;
}
