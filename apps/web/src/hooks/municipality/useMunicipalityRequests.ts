import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { municipalityRequestService } from '../../services/municipality/request.service';

export const municipalityRequestKeys = {
	all: ['municipality-requests'] as const,
	list: () => [...municipalityRequestKeys.all, 'list'] as const,
};

export function useMunicipalityRequests() {
	return useQuery({
		queryKey: municipalityRequestKeys.list(),
		queryFn: () => municipalityRequestService.listRequests(),
	});
}

export function useUpdateMunicipalityRequestStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, action, denialReason }: { id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', denialReason?: string }) =>
			municipalityRequestService.updateStatus(id, action, denialReason),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: municipalityRequestKeys.list() });
		},
	});
}
export function useCreateMunicipalityRequest() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { disciplineId: string, classId: string, quantity: number }) =>
			municipalityRequestService.createRequest(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: municipalityRequestKeys.list() });
		},
	});
}
