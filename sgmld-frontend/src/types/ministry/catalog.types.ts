// ==================================
// CATALOG TYPES
// ==================================

export type CatalogStatus = 'ACTIVE' | 'INACTIVE';

/**
 * Interface base para itens de catálogo
 */
interface CatalogItemBase {
	id: string;
	name: string;
	status: CatalogStatus;
	createdAt: string;
	updatedAt: string;
}

// ---------------------------
// DISCIPLINAS
// ---------------------------

export interface Discipline extends CatalogItemBase {
	code: string | null;
}

// ---------------------------
// CLASSES
// ---------------------------

export interface SchoolClass extends CatalogItemBase { }

// ---------------------------
// PAGINAÇÃO E RESPOSTAS
// ---------------------------

export interface CatalogPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface DisciplinesListResponse {
	status: 'success' | 'error';
	data: Discipline[];
	pagination?: CatalogPaginationMeta;
}

export interface DisciplineResponse {
	status: 'success' | 'error';
	data: Discipline;
}

export interface SchoolClassesListResponse {
	status: 'success' | 'error';
	data: SchoolClass[];
	pagination?: CatalogPaginationMeta;
}

export interface SchoolClassResponse {
	status: 'success' | 'error';
	data: SchoolClass;
}

// ---------------------------
// PARÂMETROS
// ---------------------------

export interface CatalogListParams {
	page?: number;
	limit?: number;
	status?: CatalogStatus;
	search?: string;
}

export interface CreateDisciplineData {
	name: string;
	code?: string;
}

export interface UpdateDisciplineData {
	name?: string;
	code?: string;
	status?: CatalogStatus;
}

export interface CreateSchoolClassData {
	name: string;
}

export interface UpdateSchoolClassData {
	name?: string;
	status?: CatalogStatus;
}
