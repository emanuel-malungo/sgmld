import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { municipalityProfileService } from '../../services/municipality/profile.service';

export const municipalityProfileKeys = {
	all: ['municipality-profile'] as const,
};

export function useMunicipalityProfile() {
	return useQuery({
		queryKey: municipalityProfileKeys.all,
		queryFn: () => municipalityProfileService.getProfile(),
	});
}

export function useUpdateMunicipalityPassword() {
	return useMutation({
		mutationFn: ({ password, newPassword }: { password: string, newPassword: string }) =>
			municipalityProfileService.updatePassword(password, newPassword),
	});
}

export function useUpdateMunicipalityProfile() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: { name: string; email: string }) => municipalityProfileService.updateProfile(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: municipalityProfileKeys.all });
		}
	});
}
