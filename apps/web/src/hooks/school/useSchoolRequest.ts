import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schoolRequestService, type CreateBatchRequestsInput } from '../../services/school/request.service';
import toast from 'react-hot-toast';

// Query keys
export const schoolRequestKeys = {
	all: ['school-requests'] as const,
	lists: () => [...schoolRequestKeys.all, 'list'] as const,
	list: (filters?: { status?: string; search?: string }) =>
		[...schoolRequestKeys.lists(), filters] as const,
	details: () => [...schoolRequestKeys.all, 'detail'] as const,
	detail: (id: string) => [...schoolRequestKeys.details(), id] as const,
};

// Hook to list school requests
export const useSchoolRequests = (filters?: { status?: string; search?: string }) => {
	return useQuery({
		queryKey: schoolRequestKeys.list(filters),
		queryFn: () => schoolRequestService.listRequests(filters),
	});
};

// Hook to get request detail
export const useSchoolRequestDetail = (id: string) => {
	return useQuery({
		queryKey: schoolRequestKeys.detail(id),
		queryFn: () => schoolRequestService.getRequestDetail(id),
		enabled: !!id,
	});
};

// Hook to create batch requests
export const useCreateBatchRequests = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateBatchRequestsInput) =>
			schoolRequestService.createBatchRequests(data),
		onSuccess: (data) => {
			// Invalidate and refetch requests list
			queryClient.invalidateQueries({ queryKey: schoolRequestKeys.lists() });
			toast.success(data.message);
		},
		onError: (error: any) => {
			toast.error(error.response?.data?.message || 'Erro ao criar pedidos.');
		},
	});
};
