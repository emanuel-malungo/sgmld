import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/ministry/user.service';
import type {
	UsersListParams,
	CreateUserData,
	UpdateUserData,
	ChangePasswordData,
	ChangeStatusData,
} from '../../types/ministry/user.types';

// ==================================
// QUERY KEYS
// ==================================

export const userKeys = {
	all: ['users'] as const,
	lists: () => [...userKeys.all, 'list'] as const,
	list: (params?: UsersListParams) => [...userKeys.lists(), params] as const,
	details: () => [...userKeys.all, 'detail'] as const,
	detail: (id: string) => [...userKeys.details(), id] as const,
};

// ==================================
// QUERIES
// ==================================

/**
 * Hook para listar usuários com paginação e busca
 */
export function useUsers(params?: UsersListParams) {
	return useQuery({
		queryKey: userKeys.list(params),
		queryFn: () => userService.list(params),
	});
}

// ==================================
// MUTATIONS
// ==================================

/**
 * Hook para criar usuário
 */
export function useCreateUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateUserData) => userService.create(data),
		onSuccess: async () => {
			// Invalidar lista de usuários para recarregar
			await queryClient.invalidateQueries({ queryKey: userKeys.lists() });
			await queryClient.refetchQueries({ queryKey: userKeys.lists() });
		},
	});
}

/**
 * Hook para atualizar usuário
 */
export function useUpdateUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateUserData }) =>
			userService.update(id, data),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: userKeys.lists() });
			await queryClient.refetchQueries({ queryKey: userKeys.lists() });
		},
	});
}

/**
 * Hook para alterar status do usuário
 */
export function useChangeUserStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ChangeStatusData }) =>
			userService.changeStatus(id, data),
		onMutate: async ({ id, data }) => {
			// Cancelar qualquer refetch em andamento
			await queryClient.cancelQueries({ queryKey: userKeys.lists() });

			// Snapshot do valor anterior
			const previousUsers = queryClient.getQueriesData({ queryKey: userKeys.lists() });

			// Atualizar otimisticamente o cache
			queryClient.setQueriesData({ queryKey: userKeys.lists() }, (old: any) => {
				if (!old?.data) return old;
				
				return {
					...old,
					data: old.data.map((user: any) =>
						user.id === id ? { ...user, active: data.active } : user
					),
				};
			});

			return { previousUsers };
		},
		onError: (_err, _variables, context) => {
			// Reverter em caso de erro
			if (context?.previousUsers) {
				context.previousUsers.forEach(([queryKey, data]) => {
					queryClient.setQueryData(queryKey, data);
				});
			}
		},
		onSettled: () => {
			// Sempre refetch após mutation para garantir sincronização
			queryClient.invalidateQueries({ queryKey: userKeys.lists() });
		},
	});
}

/**
 * Hook para alterar senha do usuário
 */
export function useChangeUserPassword() {
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ChangePasswordData }) =>
			userService.changePassword(id, data),
	});
}

// ==================================
// HOOK COMBINADO
// ==================================

/**
 * Hook que combina todas as operações de usuário
 */
export function useUserManagement(params?: UsersListParams) {
	const usersQuery = useUsers(params);
	const createMutation = useCreateUser();
	const updateMutation = useUpdateUser();
	const changeStatusMutation = useChangeUserStatus();
	const changePasswordMutation = useChangeUserPassword();

	return {
		// Query
		users: usersQuery.data?.data ?? [],
		meta: usersQuery.data?.meta,
		isLoading: usersQuery.isLoading,
		isError: usersQuery.isError,
		error: usersQuery.error,
		refetch: usersQuery.refetch,

		// Mutations
		createUser: createMutation.mutateAsync,
		isCreating: createMutation.isPending,

		updateUser: updateMutation.mutateAsync,
		isUpdating: updateMutation.isPending,

		changeStatus: changeStatusMutation.mutateAsync,
		isChangingStatus: changeStatusMutation.isPending,

		changePassword: changePasswordMutation.mutateAsync,
		isChangingPassword: changePasswordMutation.isPending,
	};
}

export default useUserManagement;
