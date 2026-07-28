import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ministryProfileService } from '../../services/ministry/profile.service';

export const ministryProfileKeys = {
	all: ['ministry-profile'] as const,
};

export function useMinistryProfile() {
	return useQuery({
		queryKey: ministryProfileKeys.all,
		queryFn: () => ministryProfileService.getProfile(),
	});
}

export function useUpdateMinistryPassword() {
	return useMutation({
		mutationFn: ({ password, newPassword }: { password: string, newPassword: string }) =>
			ministryProfileService.updatePassword(password, newPassword),
	});
}

export function useUpdateMinistryProfile() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: { name: string; email: string }) => ministryProfileService.updateProfile(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ministryProfileKeys.all });
		}
	});
}
