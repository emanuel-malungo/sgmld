import api from '../../utils/api.utils';
import type { ProvinceProfile } from '../../types/province';

// Reusing ProvinceProfile type since structure is identical for now
// Ideally we should have a shared type or a specific MunicipalityProfile type
export interface MunicipalityProfile extends ProvinceProfile { }

export class MunicipalityProfileService {
	async getProfile(): Promise<MunicipalityProfile> {
		const response = await api.get<{ status: string, data: MunicipalityProfile }>('/api/municipality/profile');
		return response.data.data;
	}

	async updatePassword(password: string, newPassword: string): Promise<{ message: string }> {
		const response = await api.put<{ status: string, message: string }>('/api/municipality/profile/password', {
			currentPassword: password,
			newPassword
		});
		return response.data;
	}

	async updateProfile(data: { name: string; email: string }): Promise<MunicipalityProfile> {
		const response = await api.put<{ status: string, data: MunicipalityProfile }>('/api/municipality/profile', data);
		return response.data.data;
	}
}

export const municipalityProfileService = new MunicipalityProfileService();
