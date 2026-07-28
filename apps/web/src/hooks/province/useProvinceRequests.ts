import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { provinceRequestService } from '../../services/province/request.service';

export const provinceRequestKeys = {
    all: ['province-requests'] as const,
    list: () => [...provinceRequestKeys.all, 'list'] as const,
};

export function useProvinceRequests() {
    return useQuery({
        queryKey: provinceRequestKeys.list(),
        queryFn: () => provinceRequestService.listRequests(),
    });
}

export function useUpdateProvinceRequestStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, action, denialReason }: { id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', denialReason?: string }) =>
            provinceRequestService.updateStatus(id, action, denialReason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: provinceRequestKeys.list() });
        },
    });
}

export function useCreateProvinceRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { disciplineId: string, classId: string, quantity: number }) =>
            provinceRequestService.createRequest(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: provinceRequestKeys.list() });
        },
    });
}
