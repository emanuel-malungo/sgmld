import type { Institution } from '../auth.types';
import type { Discipline, SchoolClass } from './catalog.types';

// ==================================
// REQUEST TYPES
// ==================================

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'DENIED' | 'COMPLETED' | 'ESCALATED';

/**
 * Pedido do sistema
 */
export interface Request {
	id: string;
	requesterId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	status: RequestStatus;
	denialReason?: string | null;
	createdAt: string;
	updatedAt: string;
	requester?: Institution;
	discipline?: Discipline;
	schoolClass?: SchoolClass;
	availableStock?: number;
}

// ---------------------------
// PAGINAÇÃO E RESPOSTAS
// ---------------------------

export interface RequestPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface RequestsListResponse {
	status: 'success' | 'error';
	data: Request[];
	pagination: RequestPaginationMeta;
}

export interface RequestResponse {
	status: 'success' | 'error';
	data: Request;
}

// ---------------------------
// PARÂMETROS
// ---------------------------

export interface RequestListParams {
	page?: number;
	limit?: number;
	status?: RequestStatus;
	search?: string;
}

export interface CreateRequestData {
	requesterId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
}

export interface DenyRequestData {
	denialReason: string;
}
