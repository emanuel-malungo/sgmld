import type { Institution } from '../auth.types';
import type { Lot } from './lot.types';

// ==================================
// MOVEMENT TYPES
// ==================================

export type MovementStatus = 'IN_TRANSIT' | 'DELIVERED' | 'DELAYED' | 'CANCELLED';

import type { Alert } from './alert.types';



/**
 * Movimentação de lote
 * ATUALIZADO: Agora inclui quantity para suportar movimentações parciais
 */
export interface Movement {
	id: string;
	code: string;
	lotId: string;
	originId: string;
	destinationId: string;
	quantity: number; // Quantidade sendo movimentada (pode ser fração do lote)
	quantityReceived?: number | null; // Quantidade efetivamente recebida
	departureDate: string;
	expectedArrival: string;
	arrivalDate?: string | null;
	status: MovementStatus;
	confirmed: boolean;

	// Driver info
	driverName?: string | null;
	vehicleModel?: string | null;
	vehiclePlate?: string | null;
	justification?: string | null;

	createdAt: string;
	updatedAt: string;

	// Relations
	lot?: Lot;
	origin?: Institution;
	destination?: Institution;
	alerts?: Alert[];
}

/**
 * Estatísticas de movimentações
 */
export interface MovementStatistics {
	total: number;
	byStatus: {
		inTransit: number;
		delivered: number;
		delayed: number;
		cancelled: number;
	};
	quantityInTransit?: number; // Total de quantidade em trânsito
}

// ---------------------------
// PAGINAÇÃO E RESPOSTAS
// ---------------------------

export interface MovementPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface MovementsListResponse {
	status: 'success' | 'error';
	data: Movement[];
	pagination: MovementPaginationMeta;
}

export interface MovementResponse {
	status: 'success' | 'error';
	data: Movement;
}

// ---------------------------
// PARÂMETROS
// ---------------------------

export interface MovementListParams {
	page?: number;
	limit?: number;
	status?: MovementStatus;
	search?: string;
	originId?: string;
	destinationId?: string;
	lotId?: string;
	institutionId?: string;
}

export interface CreateMovementData {
	lotId: string;
	originId: string; // ID da instituição de origem
	destinationId: string; // ID da instituição de destino
	quantity: number; // Quantidade a ser movimentada
	departureDate: Date;
	expectedArrival: Date;
	driverName?: string;
	vehicleModel?: string;
	vehiclePlate?: string;
	justification?: string;
}

export interface ConfirmReceiptData {
	arrivalDate?: Date;
	quantityReceived?: number; // Se diferente da quantidade enviada, indica divergência
}

export interface UpdateMovementStatusData {
	status: MovementStatus;
	justification?: string;
}

export interface CreateMovementAlertData {
	message: string;
}
