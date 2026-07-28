import type { Movement } from './movement.types';
import type { Lot } from './lot.types';
import type { Stock } from './stock.types';
import type { Request } from './request.types';

// ==================================
// ALERT TYPES
// ==================================

export type AlertType = 'DELAY' | 'INCIDENT' | 'NO_STOCK' | 'OTHER';
export type AlertSeverity = 'HIGH' | 'MEDIUM' | 'LOW';
export type AlertSource = 'SYSTEM' | 'MANUAL';

/**
 * Alerta do sistema
 */
export interface Alert {
	id: string;
	type: AlertType;
	severity: AlertSeverity;
	source: AlertSource;
	message: string;
	location: string;
	resolved: boolean;
	resolvedAt?: string | null;
	resolvedBy?: string | null;

	movementId?: string | null;
	lotId?: string | null;
	stockId?: string | null;
	requestId?: string | null;

	createdAt: string;
	updatedAt: string;

	// Relations (simplified to avoid circular dependency issues if imported directly, though imports above are fine)
	movement?: Partial<Movement>;
	lot?: Partial<Lot>;
	stock?: Partial<Stock>;
	request?: Partial<Request>;
}

/**
 * Estatísticas de alertas
 */
export interface AlertStatistics {
	total: number;
	byType: Record<AlertType, number>;
	bySeverity: Record<AlertSeverity, number>;
	bySource: Record<AlertSource, number>;
	resolved: number;
	unresolved: number;
	unresolvedHigh: number;
}

// ---------------------------
// PAGINAÇÃO E RESPOSTAS
// ---------------------------

export interface AlertPaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface AlertsListResponse {
	status: 'success' | 'error';
	data: Alert[];
	pagination: AlertPaginationMeta;
}

export interface AlertResponse {
	status: 'success' | 'error';
	data: Alert;
}

// ---------------------------
// PARÂMETROS
// ---------------------------

export interface AlertListParams {
	page?: number;
	limit?: number;
	search?: string;
	type?: AlertType;
	severity?: AlertSeverity;
	source?: AlertSource;
	resolved?: boolean;
	movementId?: string;
	lotId?: string;
	stockId?: string;
	requestId?: string;
}

export interface CreateAlertData {
	type: AlertType;
	severity?: AlertSeverity;
	message: string;
	location: string;
	movementId?: string;
	lotId?: string;
	stockId?: string;
	requestId?: string;
}

export interface ResolveAlertData {
	resolvedBy: string;
}
