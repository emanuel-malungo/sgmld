import api from '../../utils/api.utils';

export interface MinistryProfile {
	id: string;
	name: string;
	email: string;
	role: string;
	active: boolean;
	institution: {
		id: string;
		name: string;
		type: string;
	};
	createdAt: string;
	updatedAt: string;
}

export class MinistryProfileService {
	async getProfile(): Promise<MinistryProfile> {
		const response = await api.get<{ status: string, data: MinistryProfile }>('/api/ministry/profile');
		return response.data.data;
	}

	async updatePassword(password: string, newPassword: string): Promise<{ message: string }> {
		const response = await api.put<{ status: string, message: string }>('/api/ministry/profile/password', {
			currentPassword: password,
			newPassword
		});
		return response.data;
	}

	async updateProfile(data: { name: string; email: string }): Promise<MinistryProfile> {
		const response = await api.put<{ status: string, data: MinistryProfile }>('/api/ministry/profile', data);
		return response.data.data;
	}
}

export const ministryProfileService = new MinistryProfileService();
