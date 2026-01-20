import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { movementService } from '../../services/ministry/movement.service';
import type {
	MovementListParams,
	CreateMovementData,
	ConfirmReceiptData,
	UpdateMovementStatusData,
	CreateMovementAlertData,
} from '../../types/ministry/movement.types';
import { lotKeys } from './useLot';

// ==================================
// QUERY KEYS
// ==================================

export const movementKeys = {
	all: ['movements'] as const,
	lists: () => [...movementKeys.all, 'list'] as const,
	list: (params?: MovementListParams) => [...movementKeys.lists(), params] as const,
	details: () => [...movementKeys.all, 'detail'] as const,
	detail: (id: string) => [...movementKeys.details(), id] as const,
	stats: () => [...movementKeys.all, 'stats'] as const,
};

// ==================================
// HOOKS
// ==================================

export function useMovements(params?: MovementListParams) {
	return useQuery({
		queryKey: movementKeys.list(params),
		queryFn: () => movementService.listMovements(params),
	});
}

export function useMovement(id: string) {
	return useQuery({
		queryKey: movementKeys.detail(id),
		queryFn: () => movementService.getMovementById(id),
		enabled: !!id,
	});
}

export function useMovementStatistics() {
	return useQuery({
		queryKey: movementKeys.stats(),
		queryFn: () => movementService.getStatistics(),
	});
}

export function useCreateMovement() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateMovementData) => movementService.createMovement(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: movementKeys.lists() });
			queryClient.invalidateQueries({ queryKey: movementKeys.stats() });
			// Invalidate lots as well since lot status changes to PENDING
			queryClient.invalidateQueries({ queryKey: lotKeys.lists() });
			queryClient.invalidateQueries({ queryKey: lotKeys.details() });
		},
	});
}

export function useConfirmReceipt() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ConfirmReceiptData }) =>
			movementService.confirmReceipt(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: movementKeys.lists() });
			queryClient.invalidateQueries({ queryKey: movementKeys.detail(id) });
			queryClient.invalidateQueries({ queryKey: movementKeys.stats() });
		},
	});
}

export function useUpdateMovementStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateMovementStatusData }) =>
			movementService.updateMovementStatus(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: movementKeys.lists() });
			queryClient.invalidateQueries({ queryKey: movementKeys.detail(id) });
			queryClient.invalidateQueries({ queryKey: movementKeys.stats() });
		},
	});
}

export function useCreateMovementAlert() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: CreateMovementAlertData }) =>
			movementService.createAlert(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: movementKeys.detail(id) });
		},
	});
}

export function useCheckDelayedMovements() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => movementService.checkDelayedMovements(),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: movementKeys.lists() });
			queryClient.invalidateQueries({ queryKey: movementKeys.stats() });
		},
	});
}

// ==================================
// COMBINED HOOK
// ==================================

export function useMovementManagement(params?: MovementListParams) {
	const listQuery = useMovements(params);
	const statsQuery = useMovementStatistics();
	const createMutation = useCreateMovement();
	const confirmMutation = useConfirmReceipt();
	const updateStatusMutation = useUpdateMovementStatus();
	const createAlertMutation = useCreateMovementAlert();

	return {
		movements: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading || statsQuery.isLoading,
		statistics: statsQuery.data,

		createMovement: createMutation.mutateAsync,
		isCreating: createMutation.isPending,

		confirmReceipt: confirmMutation.mutateAsync,
		isConfirming: confirmMutation.isPending,

		updateStatus: updateStatusMutation.mutateAsync,
		isUpdatingStatus: updateStatusMutation.isPending,

		createAlert: createAlertMutation.mutateAsync,
		isCreatingAlert: createAlertMutation.isPending,
	};
}

export default {
	useMovements,
	useMovement,
	useMovementStatistics,
	useCreateMovement,
	useConfirmReceipt,
	useUpdateMovementStatus,
	useCreateMovementAlert,
	useCheckDelayedMovements,
	useMovementManagement,
};
