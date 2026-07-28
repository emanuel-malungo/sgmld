import { Alert, AlertType, AlertSeverity, AlertSource } from '@prisma/client';

/**
 * Tipo base de alerta
 */
export interface AlertData extends Alert {}

/**
 * Alerta com dados relacionados
 */
export interface AlertWithRelations extends Alert {
	movement?: {
		id: string;
		code: string;
		origin: { name: string };
		destination: { name: string };
	} | null;
	lot?: {
		id: string;
		code: string;
	} | null;
	stock?: {
		id: string;
		institution: { name: string };
	} | null;
	request?: {
		id: string;
		quantity: number;
		status: string;
	} | null;
}

/**
 * Estatísticas de alertas
 */
export interface AlertStatistics {
	total: number;
	byType: {
		[key in AlertType]: number;
	};
	bySeverity: {
		[key in AlertSeverity]: number;
	};
	bySource: {
		[key in AlertSource]: number;
	};
	resolved: number;
	unresolved: number;
	unresolvedHigh: number;
}

/**
 * Resposta de listagem paginada
 */
export interface AlertListResponse {
	data: AlertWithRelations[];
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
	};
}
