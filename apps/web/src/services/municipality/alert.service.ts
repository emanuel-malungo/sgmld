import api from '../../utils/api.utils';

export interface MunicipalityAlert {
	id: string;
	type: 'DELAY' | 'INCIDENT' | 'NO_STOCK' | 'OTHER';
	severity: 'HIGH' | 'MEDIUM' | 'LOW';
	source: 'SYSTEM' | 'MANUAL';
	message: string;
	location?: string | null;
	createdAt: string;
	resolved: boolean;
	// Optional relations for linking
	stockId?: string;
	requestId?: string;
	movementId?: string;
	lotId?: string;
}

export const MunicipalityAlertService = {
	getAlerts: async (): Promise<MunicipalityAlert[]> => {
		const response = await api.get('/api/municipality/alerts');
		return response.data.data || [];
	},

	resolveAlert: async (id: string): Promise<void> => {
		await api.patch(`/api/municipality/alerts/${id}/resolve`);
	}
};
