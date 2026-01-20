import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { provinceDeliveryService } from '../../services/province/delivery.service';

export const provinceDeliveryKeys = {
    all: ['province-deliveries'] as const,
    pending: () => [...provinceDeliveryKeys.all, 'pending'] as const,
    history: () => [...provinceDeliveryKeys.all, 'history'] as const,
};

export function useProvincePendingDeliveries() {
    return useQuery({
        queryKey: provinceDeliveryKeys.pending(),
        queryFn: () => provinceDeliveryService.listPending(),
    });
}

export function useProvinceDeliveryHistory() {
    return useQuery({
        queryKey: provinceDeliveryKeys.history(),
        queryFn: () => provinceDeliveryService.listHistory(),
    });
}

export function useConfirmProvinceDelivery() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => provinceDeliveryService.confirmDelivery(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: provinceDeliveryKeys.pending() });
            queryClient.invalidateQueries({ queryKey: provinceDeliveryKeys.history() });
            // Also invalidate stock as it changes
            queryClient.invalidateQueries({ queryKey: ['province-stock'] });
        },
    });
}
