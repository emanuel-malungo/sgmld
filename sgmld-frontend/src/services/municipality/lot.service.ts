import api from '../../utils/api.utils';

export interface MunicipalityLot {
	id: string;
	code: string;
	date: string;
	quantity: number;
	items: string;
	status: 'available' | 'pending' | 'distributed' | 'exhausted';
	// Nova estrutura: distribuição do lote por instituição
	distribution?: {
		institutionId: string;
		institutionName: string;
		quantity: number;
	}[];
	// Removido: origin e destination (agora usa distribution)
}

export const MunicipalityLotService = {
	getLots: async (type: 'received' | 'sent'): Promise<MunicipalityLot[]> => {
		const response = await api.get('/api/municipality/lots', { params: { type } });
		return response.data.data || [];
	},

	sendToSchool: async (data: {
		lotId: string;
		schoolId: string;
		quantity: number;
		departureDate: Date;
		expectedArrival: Date;
		driverName?: string;
		vehicleModel?: string;
		vehiclePlate?: string;
	}) => {
		const response = await api.post('/api/municipality/lots/send-to-school', data);
		return response.data;
	}
};
