import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { requestService } from '../../services/ministry/request.service';
import type {
	RequestListParams,
	CreateRequestData,
	DenyRequestData,
} from '../../types/ministry/request.types';

// ==================================
// QUERY KEYS
// ==================================

export const requestKeys = {
	all: ['requests'] as const,
	lists: () => [...requestKeys.all, 'list'] as const,
	list: (params?: RequestListParams) => [...requestKeys.lists(), params] as const,
	details: () => [...requestKeys.all, 'detail'] as const,
	detail: (id: string) => [...requestKeys.details(), id] as const,
};

// ==================================
// HOOKS
// ==================================

export function useRequests(params?: RequestListParams) {
	return useQuery({
		queryKey: requestKeys.list(params),
		queryFn: () => requestService.listRequests(params),
	});
}

export function useRequest(id: string) {
	return useQuery({
		queryKey: requestKeys.detail(id),
		queryFn: () => requestService.getRequestById(id),
		enabled: !!id,
	});
}

export function useCreateRequest() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateRequestData) => requestService.createRequest(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
		},
	});
}

export function useAcceptRequest() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => requestService.acceptRequest(id),
		onSuccess: (_, id) => {
			queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
			queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
		},
	});
}

export function useDenyRequest() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: DenyRequestData }) =>
			requestService.denyRequest(id, data),
		onSuccess: (_, { id }) => {
			queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
			queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
		},
	});
}

export function useCompleteRequest() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => requestService.completeRequest(id),
		onSuccess: (_, id) => {
			queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
			queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
		},
	});
}

// ==================================
// COMBINED HOOK
// ==================================

export function useRequestManagement(params?: RequestListParams) {
	const listQuery = useRequests(params);
	const createMutation = useCreateRequest();
	const acceptMutation = useAcceptRequest();
	const denyMutation = useDenyRequest();
	const completeMutation = useCompleteRequest();

	return {
		requests: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading,

		createRequest: createMutation.mutateAsync,
		isCreating: createMutation.isPending,

		acceptRequest: acceptMutation.mutateAsync,
		isAccepting: acceptMutation.isPending,

		denyRequest: denyMutation.mutateAsync,
		isDenying: denyMutation.isPending,

		completeRequest: completeMutation.mutateAsync,
		isCompleting: completeMutation.isPending,
	};
}

export default {
	useRequests,
	useRequest,
	useCreateRequest,
	useAcceptRequest,
	useDenyRequest,
	useCompleteRequest,
	useRequestManagement,
};
