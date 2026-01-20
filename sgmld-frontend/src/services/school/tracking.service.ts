import api from '../../utils/api.utils';
import type { Movement } from '../../types/ministry/movement.types';

// ==================================
// SCHOOL TRACKING SERVICE
// ==================================

class SchoolTrackingService {
	/**
	 * List movements/tracking for the school
	 * Shows movements where school is the destination
	 */
	async listMovements(): Promise<Movement[]> {
		const response = await api.get<{ data: Movement[] }>('/api/school/tracking');
		return response.data.data;
	}

	/**
	 * Get movement detail with tracking timeline
	 */
	async getMovementDetail(movementId: string): Promise<Movement> {
		const response = await api.get<{ data: Movement }>(`/api/school/tracking/${movementId}`);
		return response.data.data;
	}
}

export const schoolTrackingService = new SchoolTrackingService();
