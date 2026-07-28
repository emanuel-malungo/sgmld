import type { Institution } from '../auth.types';
import type { Discipline, SchoolClass } from './catalog.types';

// ==================================
// LOT TYPES
// ==================================

export type LotStatus = 'AVAILABLE' | 'PENDING' | 'DISTRIBUTED' | 'EXHAUSTED';
export type LotHistoryType = 'system' | 'transport' | 'success' | 'error';

/**
 * Item do histórico do lote
 */
export interface LotHistory {
	date: string;
	action: string;
	description: string;
	type: LotHistoryType;
}

/**
 * Localização de distribuição de lote
 */
export interface LotDistribution {
	institutionId: string;
	institutionName: string;
	institutionType: string;
	quantity: number;
}

/**
 * Estatísticas de distribuição do lote
 */
export interface LotDistributionStats {
	totalQuantity: number;
	distributed: number;
	inTransit: number;
	locations: LotDistribution[];
}

/**
 * Lote do sistema
 * ATUALIZADO: Removido destinationId (agora usa distribution para rastrear localização)
 */
export interface Lot {
	id: string;
	code: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	originId: string;
	// Removido: destinationId (destino agora é por movimento, não por lote)
	status: LotStatus;
	history: LotHistory[];
	createdAt: string;
	updatedAt: string;

	// Relations
	discipline?: Discipline;
	schoolClass?: SchoolClass;
	origin?: Institution;
	// Removido: destination (usa distribution para ver onde o lote está)
	distribution?: LotDistributionStats;
	movements?: any[]; // Tipo será definido no módulo de movimentos
}

/**
 * Estatísticas de lotes
 */
export interface LotStatistics {
	total: number;
	byStatus: {
		available: number;
		pending: number;
		distributed: number;
		exhausted: number;
	};
	totalBooks: number;
}

/**
 * Resultado da criação em batch
 */
export interface BatchLotResult {
	success: boolean;
	created: number;
	lots: Lot[];
}

// ---------------------------
// PAGINAÇÃO E RESPOSTAS
// ---------------------------

export interface LotPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface LotsListResponse {
	status: 'success' | 'error';
	data: Lot[];
	pagination: LotPaginationMeta;
}

export interface LotResponse {
	status: 'success' | 'error';
	data: Lot;
}

export interface BatchLotResponse {
	status: 'success' | 'error';
	data: BatchLotResult;
}

// ---------------------------
// PARÂMETROS
// ---------------------------

export interface LotListParams {
	page?: number;
	limit?: number;
	status?: LotStatus;
	search?: string;
	disciplineId?: string;
	classId?: string;
	originId?: string;
	destinationId?: string;
	institutionId?: string;
}

export interface CreateLotData {
	disciplineId: string;
	classId: string;
	quantity: number;
	originId?: string;
	// Removido: destinationId (destino é definido via Movement, não no Lot)
}

export interface CreateBatchLotData {
	disciplineIds: string[];
	classIds: string[];
	quantity: number;
	originId?: string;
	// Removido: destinationId (destino é definido via Movement, não no Lot)
}

export interface UpdateLotStatusData {
	status: LotStatus;
	actionDescription?: string;
}

export interface AddLotHistoryData {
	action: string;
	description: string;
	type: LotHistoryType;
}
