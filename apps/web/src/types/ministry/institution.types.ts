import type { InstitutionType } from '../auth.types';

// ==================================
// INSTITUTION TYPES
// ==================================

/**
 * Instituição pai resumida
 */
export interface ParentInstitution {
	name: string;
	type: InstitutionType;
}

/**
 * Instituição filha resumida
 */
export interface ChildInstitution {
	id: string;
	name: string;
	type: InstitutionType;
}

/**
 * Instituição do sistema
 */
export interface Institution {
	id: string;
	name: string;
	type: InstitutionType;
	parentId: string | null;
	parent?: ParentInstitution | null;
	children?: ChildInstitution[];
	createdAt: string;
}

/**
 * Metadados de paginação
 */
export interface InstitutionPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

/**
 * Resposta paginada de instituições
 */
export interface InstitutionsListResponse {
	status: 'success' | 'error';
	data: Institution[];
	meta: InstitutionPaginationMeta;
}

/**
 * Resposta de instituição única
 */
export interface InstitutionResponse {
	status: 'success' | 'error';
	data: Institution;
}

/**
 * Parâmetros de listagem
 */
export interface InstitutionsListParams {
	page?: number;
	limit?: number;
	type?: InstitutionType;
	parentId?: string;
}

/**
 * Dados para criar instituição
 */
export interface CreateInstitutionData {
	name: string;
	type: InstitutionType;
	parentId?: string | null;
}

/**
 * Dados para atualizar instituição
 */
export interface UpdateInstitutionData {
	name?: string;
	parentId?: string | null;
}
