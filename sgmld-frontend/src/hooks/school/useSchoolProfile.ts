import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../utils/api.utils';
import { toastSuccess, toastError } from '../../utils/toast.utils';

export interface SchoolProfile {
	name: string;
	code: string;
	province: string;
	municipality: string;
	director: string;
	email: string;
}

interface ChangePasswordData {
	current: string;
	new: string;
}

export const useSchoolProfile = () => {
	// Query para buscar dados do perfil
	const profileQuery = useQuery<SchoolProfile>({
		queryKey: ['school-profile'],
		queryFn: async () => {
			const response = await api.get('api/school/profile');
			return response.data.data;
		},
		refetchOnWindowFocus: false
	});

	// Mutation para alterar senha
	const changePasswordMutation = useMutation({
		mutationFn: async (data: ChangePasswordData) => {
			const response = await api.put('api/school/profile/password', {
				currentPassword: data.current,
				newPassword: data.new
			});
			return response.data;
		},
		onSuccess: () => {
			toastSuccess('Senha alterada com sucesso!');
		},
		onError: (error: any) => {
			const msg = error.response?.data?.message || 'Erro ao alterar senha. Verifique sua senha atual.';
			toastError(msg);
		}
	});

	return {
		profile: profileQuery.data,
		isLoading: profileQuery.isLoading,
		isError: profileQuery.isError,
		changePassword: changePasswordMutation.mutateAsync,
		isChangingPassword: changePasswordMutation.isPending
	};
};
