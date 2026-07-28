import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stockService } from '../../services/ministry/stock.service';
import type {
	StockListParams,
	StockHistoryListParams,
	ManualAdjustmentData,
	CheckAvailabilityData,
} from '../../types/ministry/stock.types';

// ==================================
// QUERY KEYS
// ==================================

export const stockKeys = {
	all: ['stocks'] as const,
	lists: () => [...stockKeys.all, 'list'] as const,
	list: (params?: StockListParams) => [...stockKeys.lists(), params] as const,
	details: () => [...stockKeys.all, 'detail'] as const,
	detail: (id: string) => [...stockKeys.details(), id] as const,
	institution: (id: string) => [...stockKeys.all, 'institution', id] as const,
	stats: () => [...stockKeys.all, 'stats'] as const,
	history: (params?: StockHistoryListParams) => [...stockKeys.all, 'history', params] as const,
};

// ==================================
// HOOKS
// ==================================

export function useStocks(params?: StockListParams) {
	return useQuery({
		queryKey: stockKeys.list(params),
		queryFn: () => stockService.listStocks(params),
	});
}

export function useStock(id: string) {
	return useQuery({
		queryKey: stockKeys.detail(id),
		queryFn: () => stockService.getStockById(id),
		enabled: !!id,
	});
}

export function useInstitutionStocks(institutionId: string) {
	return useQuery({
		queryKey: stockKeys.institution(institutionId),
		queryFn: () => stockService.getStockByInstitution(institutionId),
		enabled: !!institutionId,
	});
}

export function useStockStatistics() {
	return useQuery({
		queryKey: stockKeys.stats(),
		queryFn: () => stockService.getStatistics(),
	});
}

export function useStockHistory(params?: StockHistoryListParams) {
	return useQuery({
		queryKey: stockKeys.history(params),
		queryFn: () => stockService.listHistory(params),
	});
}

export function useManualStockAdjustment() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ManualAdjustmentData) => stockService.manualAdjustment(data),
		onSuccess: (_, variables) => {
			// Invalidar todas as queries relacionadas
			queryClient.invalidateQueries({ queryKey: stockKeys.lists() });
			queryClient.invalidateQueries({ queryKey: stockKeys.stats() });
			queryClient.invalidateQueries({ queryKey: stockKeys.history() });
			queryClient.invalidateQueries({ queryKey: stockKeys.institution(variables.institutionId) });
		},
	});
}

export function useCheckStockAvailability() {
	return useMutation({
		mutationFn: (data: CheckAvailabilityData) => stockService.checkAvailability(data),
	});
}

// ==================================
// COMBINED HOOKS
// ==================================

export function useStockManagement(params?: StockListParams) {
	const listQuery = useStocks(params);
	const statsQuery = useStockStatistics();
	const manualAdjustmentMutation = useManualStockAdjustment();

	return {
		stocks: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading || statsQuery.isLoading,
		statistics: statsQuery.data,

		manualAdjustment: manualAdjustmentMutation.mutateAsync,
		isAdjusting: manualAdjustmentMutation.isPending,
	};
}

export default {
	useStocks,
	useStock,
	useInstitutionStocks,
	useStockStatistics,
	useStockHistory,
	useManualStockAdjustment,
	useCheckStockAvailability,
	useStockManagement,
};
