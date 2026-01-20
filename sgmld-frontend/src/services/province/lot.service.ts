import api from '../../utils/api.utils';
import type { ProvinceLot } from '../../types/province';

interface SendLotToMunicipalityPayload {
    lotId: string;
    municipalityId: string;
    quantity: number;
    departureDate: Date;
    expectedArrival: Date;
    driverName?: string;
    vehicleModel?: string;
    vehiclePlate?: string;
}

interface ListLotsParams {
    page?: number;
    limit?: number;
    search?: string;
}

interface ListLotsResponse {
    data: ProvinceLot[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export class ProvinceLotService {
    async list(params: ListLotsParams = {}): Promise<ListLotsResponse> {
        const { page = 1, limit = 10, search = '' } = params;
        const response = await api.get<{ status: string } & ListLotsResponse>('/api/province/lots', {
            params: { page, limit, search },
        });
        return {
            data: response.data.data,
            pagination: response.data.pagination,
        };
    }

    async listReceived(): Promise<ProvinceLot[]> {
        const response = await api.get<{ status: string, data: ProvinceLot[] }>('/api/province/lots/received');
        return response.data.data;
    }

    async listSent(): Promise<ProvinceLot[]> {
        const response = await api.get<{ status: string, data: ProvinceLot[] }>('/api/province/lots/sent');
        return response.data.data;
    }

    async sendToMunicipality(payload: SendLotToMunicipalityPayload): Promise<void> {
        await api.post('/api/province/lots/send-to-municipality', payload);
    }
}

export const provinceLotService = new ProvinceLotService();
