import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { provinceProfileService } from '../../services/province/profile.service';

export const provinceProfileKeys = {
    all: ['province-profile'] as const,
};

export function useProvinceProfile() {
    return useQuery({
        queryKey: provinceProfileKeys.all,
        queryFn: () => provinceProfileService.getProfile(),
    });
}

export function useUpdateProvincePassword() {
    return useMutation({
        mutationFn: ({ password, newPassword }: { password: string, newPassword: string }) =>
            provinceProfileService.updatePassword(password, newPassword),
    });
}

export function useUpdateProvinceProfile() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: { name: string; email: string }) => provinceProfileService.updateProfile(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: provinceProfileKeys.all });
        }
    });
}
