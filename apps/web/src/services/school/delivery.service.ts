import api from '../../utils/api.utils';
import type { Movement } from '../../types/ministry/movement.types';

// ==================================
// TYPES
// ==================================

export interface ConfirmDeliveryInput {
	hasIssues?: boolean;
	observation?: string;
}

// ==================================
// SCHOOL DELIVERY SERVICE
// ==================================

class SchoolDeliveryService {
	/**
	 * List pending deliveries for the school
	 * Shows movements with status DELIVERED that haven't been confirmed yet
	 */
	async listPendingDeliveries(): Promise<Movement[]> {
		const response = await api.get<{ data: Movement[] }>('/api/school/deliveries/pending');
		console.log('Pending Deliveries Response:', response.data);
		return response.data.data;
	}

	/**
	 * Confirm delivery receipt
	 * Following business rule 8.2: Stock only updates AFTER confirmation
	 */
	async confirmDelivery(movementId: string, data: ConfirmDeliveryInput): Promise<Movement> {
		const response = await api.post<{ data: Movement }>(
			`/api/school/deliveries/${movementId}/confirm`,
			data
		);
		return response.data.data;
	}

	/**
	 * Get delivery history for the school
	 * Shows all confirmed deliveries
	 */
	async getDeliveryHistory(search?: string): Promise<Movement[]> {
		const params = new URLSearchParams();
		if (search) params.append('search', search);

		const response = await api.get<{ data: Movement[] }>(
			`/api/school/deliveries/history?${params.toString()}`
		);
		return response.data.data;
	}
}

export const schoolDeliveryService = new SchoolDeliveryService();
