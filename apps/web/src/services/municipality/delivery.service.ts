import api from '../../utils/api.utils';

export interface MunicipalityDelivery {
	id: string;
	code: string;
	lotId: string;
	origin: string;
	destination: string;
	dateSent: string;
	dateArrival: string;
	items: string;
	status: 'in_transit' | 'delivered';
	observations?: string;
	driverName?: string | null;
	vehicleModel?: string | null;
	vehiclePlate?: string | null;
}

export const MunicipalityDeliveryService = {
	getDeliveries: async (status: 'pending' | 'history'): Promise<MunicipalityDelivery[]> => {
		const response = await api.get('/api/municipality/deliveries', { params: { status } });
		console.log('Response:', response.data);
		return response.data.data || []; // Backend retorna { status, data }
	},

	confirmDelivery: async (id: string): Promise<void> => {
		await api.patch(`/api/municipality/deliveries/${id}/confirm`);
	}
};
