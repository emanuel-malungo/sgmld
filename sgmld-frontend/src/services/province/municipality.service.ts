import api from '../../utils/api.utils';
import type { ProvinceMunicipality } from '../../types/province';

export class ProvinceMunicipalityService {
    async listMunicipalities(): Promise<ProvinceMunicipality[]> {
        const response = await api.get<{ status: string, data: ProvinceMunicipality[] }>('/api/province/municipalities');
        return response.data.data;
    }
}

export const provinceMunicipalityService = new ProvinceMunicipalityService();
