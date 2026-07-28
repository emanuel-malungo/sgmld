import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { institutionService } from '../../services/ministry/institution.service';
import type {
	InstitutionsListParams,
	CreateInstitutionData,
	UpdateInstitutionData,
} from '../../types/ministry/institution.types';

// ==================================
// QUERY KEYS
// ==================================

export const institutionKeys = {
	all: ['institutions'] as const,
	lists: () => [...institutionKeys.all, 'list'] as const,
	list: (params?: InstitutionsListParams) => [...institutionKeys.lists(), params] as const,
	details: () => [...institutionKeys.all, 'detail'] as const,
	detail: (id: string) => [...institutionKeys.details(), id] as const,
};

// ==================================
// QUERIES
// ==================================

/**
 * Hook para listar instituições com paginação e filtro
 */
export function useInstitutions(params?: InstitutionsListParams) {
	return useQuery({
		queryKey: institutionKeys.list(params),
		queryFn: () => institutionService.list(params),
	});
}

/**
 * Hook para buscar instituição por ID
 */
export function useInstitution(id: string) {
	return useQuery({
		queryKey: institutionKeys.detail(id),
		queryFn: () => institutionService.findById(id),
		enabled: !!id,
	});
}

// ==================================
// MUTATIONS
// ==================================

/**
 * Hook para criar instituição
 */
export function useCreateInstitution() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateInstitutionData) => institutionService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: institutionKeys.lists() });
		},
	});
}

/**
 * Hook para atualizar instituição
 */
export function useUpdateInstitution() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateInstitutionData }) =>
			institutionService.update(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: institutionKeys.lists() });
		},
	});
}

/**
 * Hook para excluir instituição
 */
export function useDeleteInstitution() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => institutionService.delete(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: institutionKeys.lists() });
		},
	});
}

// ==================================
// HOOK COMBINADO
// ==================================

/**
 * Hook que combina todas as operações de instituição
 */
export function useInstitutionManagement(params?: InstitutionsListParams) {
	const institutionsQuery = useInstitutions(params);
	const createMutation = useCreateInstitution();
	const updateMutation = useUpdateInstitution();
	const deleteMutation = useDeleteInstitution();

	return {
		// Query
		institutions: institutionsQuery.data?.data ?? [],
		meta: institutionsQuery.data?.meta,
		isLoading: institutionsQuery.isLoading,
		isError: institutionsQuery.isError,
		error: institutionsQuery.error,
		refetch: institutionsQuery.refetch,

		// Mutations
		createInstitution: createMutation.mutateAsync,
		isCreating: createMutation.isPending,

		updateInstitution: updateMutation.mutateAsync,
		isUpdating: updateMutation.isPending,

		deleteInstitution: deleteMutation.mutateAsync,
		isDeleting: deleteMutation.isPending,
	};
}

export default useInstitutionManagement;
