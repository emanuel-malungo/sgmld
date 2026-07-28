import api from '../../utils/api.utils';

export interface SchoolStatsViewModel {
	id: string;
	code: string;
	name: string;
	stockLevel: string;
	pendingRequests: number;
	status: 'active' | 'warning' | 'critical';
}

export const MunicipalitySchoolService = {
	listSchools: async (page = 1, limit = 10, search = ''): Promise<{ data: SchoolStatsViewModel[], pagination: any }> => {
		const response = await api.get('/api/municipality/schools', {
			params: { page, limit, search }
		});
		return response.data;
	},

	getSchoolDetails: async (id: string) => {
		// Placeholder if details page is implemented later
		const response = await api.get(`/api/municipality/schools/${id}`);
		return response.data;
	}
};
