import api from '../../utils/api.utils';
import type { ProvinceProfile } from '../../types/province';

export class ProvinceProfileService {
    async getProfile(): Promise<ProvinceProfile> {
        const response = await api.get<{ status: string, data: ProvinceProfile }>('/api/province/profile');
        return response.data.data;
    }

    async updatePassword(password: string, newPassword: string): Promise<{ message: string }> {
        const response = await api.put<{ status: string, message: string }>('/api/province/profile/password', {
            currentPassword: password,
            newPassword
        });
        return response.data;
    }

    async updateProfile(data: { name: string; email: string }): Promise<ProvinceProfile> {
        const response = await api.put<{ status: string, data: ProvinceProfile }>('/api/province/profile', data);
        return response.data.data;
    }
}

export const provinceProfileService = new ProvinceProfileService();
