import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lotService } from '../../services/ministry/lot.service';
import type {
	LotListParams,
	CreateLotData,
	CreateBatchLotData,
	UpdateLotStatusData,
	AddLotHistoryData,
} from '../../types/ministry/lot.types';

// ==================================
// QUERY KEYS
// ==================================

export const lotKeys = {
	all: ['lots'] as const,
	lists: () => [...lotKeys.all, 'list'] as const,
	list: (params?: LotListParams) => [...lotKeys.lists(), params] as const,
	details: () => [...lotKeys.all, 'detail'] as const,
	detail: (id: string) => [...lotKeys.details(), id] as const,
	stats: () => [...lotKeys.all, 'stats'] as const,
};

// ==================================
// HOOKS
// ==================================

export function useLots(params?: LotListParams) {
	return useQuery({
		queryKey: lotKeys.list(params),
		queryFn: () => lotService.listLots(params),
	});
}

export function useLot(id: string) {
	return useQuery({
		queryKey: lotKeys.detail(id),
		queryFn: () => lotService.getLotById(id),
		enabled: !!id,
	});
}

export function useLotStatistics() {
	return useQuery({
		queryKey: lotKeys.stats(),
		queryFn: () => lotService.getStatistics(),
	});
}

export function useCreateLot() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateLotData) => lotService.createLot(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lotKeys.lists() });
			queryClient.invalidateQueries({ queryKey: lotKeys.stats() });
		},
	});
}

export function useCreateBatchLots() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateBatchLotData) => lotService.createBatchLots(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lotKeys.lists() });
			queryClient.invalidateQueries({ queryKey: lotKeys.stats() });
		},
	});
}

export function useUpdateLotStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateLotStatusData }) =>
			lotService.updateLotStatus(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: lotKeys.lists() });
			queryClient.invalidateQueries({ queryKey: lotKeys.detail(id) });
			queryClient.invalidateQueries({ queryKey: lotKeys.stats() });
		},
	});
}

export function useAddLotHistory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: AddLotHistoryData }) =>
			lotService.addHistoryEntry(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: lotKeys.detail(id) });
		},
	});
}

// ==================================
// COMBINED HOOK
// ==================================

export function useLotManagement(params?: LotListParams) {
	const listQuery = useLots(params);
	const statsQuery = useLotStatistics();
	const createMutation = useCreateLot();
	const createBatchMutation = useCreateBatchLots();
	const updateStatusMutation = useUpdateLotStatus();

	return {
		lots: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading || statsQuery.isLoading,
		statistics: statsQuery.data,

		createLot: createMutation.mutateAsync,
		isCreating: createMutation.isPending,

		createBatchLots: createBatchMutation.mutateAsync,
		isCreatingBatch: createBatchMutation.isPending,

		updateStatus: updateStatusMutation.mutateAsync,
		isUpdatingStatus: updateStatusMutation.isPending,
	};
}

export default {
	useLots,
	useLot,
	useLotStatistics,
	useCreateLot,
	useCreateBatchLots,
	useUpdateLotStatus,
	useAddLotHistory,
	useLotManagement,
};
