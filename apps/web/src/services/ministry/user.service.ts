import api from '../../utils/api.utils';
import type {
	UsersListResponse,
	UserResponse,
	MessageResponse,
	UsersListParams,
	CreateUserData,
	UpdateUserData,
	ChangePasswordData,
	ChangeStatusData,
} from '../../types/ministry/user.types';

// ==================================
// USER SERVICE
// ==================================

const BASE_URL = '/api/ministry/users';

class UserService {
	/**
	 * Listar usuários com paginação e busca
	 */
	async list(params?: UsersListParams): Promise<UsersListResponse> {
		const response = await api.get<UsersListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Criar novo usuário
	 */
	async create(data: CreateUserData): Promise<UserResponse> {
		const response = await api.post<UserResponse>(BASE_URL, data);
		return response.data;
	}

	/**
	 * Atualizar usuário
	 */
	async update(id: string, data: UpdateUserData): Promise<UserResponse> {
		const response = await api.put<UserResponse>(`${BASE_URL}/${id}`, data);
		return response.data;
	}

	/**
	 * Alterar status do usuário (ativar/desativar)
	 */
	async changeStatus(id: string, data: ChangeStatusData): Promise<UserResponse> {
		const response = await api.patch<UserResponse>(`${BASE_URL}/${id}/status`, data);
		return response.data;
	}

	/**
	 * Alterar senha do usuário
	 */
	async changePassword(id: string, data: ChangePasswordData): Promise<MessageResponse> {
		const response = await api.patch<MessageResponse>(`${BASE_URL}/${id}/password`, data);
		return response.data;
	}
}

export const userService = new UserService();
export default userService;
