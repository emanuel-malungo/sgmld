import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertService } from '../../services/ministry/alert.service';
import type {
	AlertListParams,
	CreateAlertData,
	ResolveAlertData,
} from '../../types/ministry/alert.types';

// ==================================
// QUERY KEYS
// ==================================

export const alertKeys = {
	all: ['alerts'] as const,
	lists: () => [...alertKeys.all, 'list'] as const,
	list: (params?: AlertListParams) => [...alertKeys.lists(), params] as const,
	details: () => [...alertKeys.all, 'detail'] as const,
	detail: (id: string) => [...alertKeys.details(), id] as const,
	stats: () => [...alertKeys.all, 'stats'] as const,
	highPriority: () => [...alertKeys.all, 'highPriority'] as const,
};

// ==================================
// HOOKS
// ==================================

export function useAlerts(params?: AlertListParams) {
	return useQuery({
		queryKey: alertKeys.list(params),
		queryFn: () => alertService.listAlerts(params),
	});
}

export function useAlert(id: string) {
	return useQuery({
		queryKey: alertKeys.detail(id),
		queryFn: () => alertService.getAlertById(id),
		enabled: !!id,
	});
}

export function useAlertStatistics() {
	return useQuery({
		queryKey: alertKeys.stats(),
		queryFn: () => alertService.getStatistics(),
	});
}

export function useHighPriorityAlerts() {
	return useQuery({
		queryKey: alertKeys.highPriority(),
		queryFn: () => alertService.getHighPriorityAlerts(),
	});
}

export function useCreateAlert() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateAlertData) => alertService.createAlert(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: alertKeys.lists() });
			queryClient.invalidateQueries({ queryKey: alertKeys.stats() });
			queryClient.invalidateQueries({ queryKey: alertKeys.highPriority() });
		},
	});
}

export function useResolveAlert() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ResolveAlertData }) =>
			alertService.resolveAlert(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: alertKeys.lists() });
			queryClient.invalidateQueries({ queryKey: alertKeys.detail(id) });
			queryClient.invalidateQueries({ queryKey: alertKeys.stats() });
			queryClient.invalidateQueries({ queryKey: alertKeys.highPriority() });
		},
	});
}

// ==================================
// COMBINED HOOK
// ==================================

export function useAlertManagement(params?: AlertListParams) {
	const listQuery = useAlerts(params);
	const statsQuery = useAlertStatistics();
	const createMutation = useCreateAlert();
	const resolveMutation = useResolveAlert();

	return {
		alerts: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading || statsQuery.isLoading,
		statistics: statsQuery.data,

		createAlert: createMutation.mutateAsync,
		isCreating: createMutation.isPending,

		resolveAlert: resolveMutation.mutateAsync,
		isResolving: resolveMutation.isPending,
	};
}

export default {
	useAlerts,
	useAlert,
	useAlertStatistics,
	useHighPriorityAlerts,
	useCreateAlert,
	useResolveAlert,
	useAlertManagement,
};
