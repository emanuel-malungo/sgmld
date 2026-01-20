import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schoolDeliveryService, type ConfirmDeliveryInput } from '../../services/school/delivery.service';
import { toastSuccess, toastError } from '../../utils/toast.utils';

// ==================================
// QUERY KEYS
// ==================================

export const schoolDeliveryKeys = {
	all: ['school-deliveries'] as const,
	pending: () => [...schoolDeliveryKeys.all, 'pending'] as const,
	history: () => [...schoolDeliveryKeys.all, 'history'] as const,
	historySearch: (search?: string) => [...schoolDeliveryKeys.history(), search] as const,
};

// ==================================
// HOOKS
// ==================================

/**
 * Hook to list pending deliveries
 */
export const useSchoolPendingDeliveries = () => {
	return useQuery({
		queryKey: schoolDeliveryKeys.pending(),
		queryFn: () => schoolDeliveryService.listPendingDeliveries(),
	});
};

/**
 * Hook to get delivery history
 */
export const useSchoolDeliveryHistory = (search?: string) => {
	return useQuery({
		queryKey: schoolDeliveryKeys.historySearch(search),
		queryFn: () => schoolDeliveryService.getDeliveryHistory(search),
	});
};

/**
 * Hook to confirm delivery
 */
export const useConfirmDelivery = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ movementId, data }: { movementId: string; data: ConfirmDeliveryInput }) =>
			schoolDeliveryService.confirmDelivery(movementId, data),
		onSuccess: (data) => {
			toastSuccess(`Recebimento do lote ${data.lot?.code || ''} confirmado! Stock atualizado.`);

			// Invalidate queries to refresh data
			queryClient.invalidateQueries({ queryKey: schoolDeliveryKeys.pending() });
			queryClient.invalidateQueries({ queryKey: schoolDeliveryKeys.history() });
			queryClient.invalidateQueries({ queryKey: ['school-stocks'] }); // Also refresh stock
		},
		onError: (error: Error) => {
			toastError(error.message || 'Erro ao confirmar recebimento.');
		},
	});
};
