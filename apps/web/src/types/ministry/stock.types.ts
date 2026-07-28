import type { Institution, InstitutionType } from '../auth.types';
import type { Discipline, SchoolClass } from './catalog.types';

// ==================================
// STOCK TYPES
// ==================================

export type StockActionType = 'ENTRY' | 'EXIT' | 'ADJUSTMENT';

/**
 * Item de stock
 */
export interface Stock {
	id: string;
	institutionId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	createdAt: string;
	updatedAt: string;
	institution?: Institution;
	discipline?: Discipline;
	schoolClass?: SchoolClass;
}

/**
 * Item do histórico de stock
 */
export interface StockHistory {
	id: string;
	stockId: string;
	action: StockActionType;
	quantity: number;
	origin: string;
	responsible: string;
	description: string;
	relatedId?: string | null;
	createdAt: string;
	stock?: Stock;
}

/**
 * Estatísticas de stock
 */
export interface StockStatistics {
	totalInstitutions: number;
	totalItems: number;
	totalQuantity: number;
	byInstitutionType: {
		ministry: number;
		provincial: number;
		municipal: number;
		school: number;
	};
}

/**
 * Resultado da verificação de disponibilidade
 */
export interface StockAvailabilityResult {
	available: boolean;
	currentQuantity: number;
}

/**
 * Estrutura agrupada por instituição
 */
export interface StockByInstitutionResponse {
	institution: {
		id: string;
		name: string;
		type: InstitutionType;
	};
	stocks: Stock[];
}

// ---------------------------
// PAGINAÇÃO E RESPOSTAS
// ---------------------------

export interface StockPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface StocksListResponse {
	status: 'success' | 'error';
	data: Stock[];
	pagination: StockPaginationMeta;
}

export interface StockHistoryListResponse {
	status: 'success' | 'error';
	data: StockHistory[];
	pagination: StockPaginationMeta;
}

export interface StockResponse {
	status: 'success' | 'error';
	data: Stock;
}

// ---------------------------
// PARÂMETROS
// ---------------------------

export interface StockListParams {
	page?: number;
	limit?: number;
	institutionId?: string;
	disciplineId?: string;
	classId?: string;
	search?: string;
}

export interface StockHistoryListParams {
	page?: number;
	limit?: number;
	institutionId?: string;
	action?: StockActionType;
	search?: string;
	startDate?: string;
	endDate?: string;
}

export interface ManualAdjustmentData {
	institutionId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	reason: string;
	responsible: string;
}

export interface CheckAvailabilityData {
	institutionId: string;
	disciplineId: string;
	classId: string;
	requiredQuantity: number;
}
