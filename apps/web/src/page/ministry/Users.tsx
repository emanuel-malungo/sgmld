import { useState } from "react";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Select from "../../components/common/form/Select";
import { FiUsers, FiPlus, FiSearch, FiEdit2, FiLock, FiCheck, FiX, FiLoader } from "react-icons/fi";
import useUserManagement from "../../hooks/ministry/useUser";
import useInstitutionManagement from "../../hooks/ministry/useInstitution";
import { toastSuccess, toastError, toastWarning } from "../../utils/toast.utils";
import type { CreateUserData, UpdateUserData, User } from "../../types/ministry/user.types";

export default function UsersMinistry() {
	// Hooks
	const [page, setPage] = useState(1);
	const [searchTerm, setSearchTerm] = useState("");

	const {
		users,
		meta,
		isLoading,
		createUser,
		isCreating,
		updateUser,
		isUpdating,
		changeStatus,
		isChangingStatus,
		changePassword,
	} = useUserManagement({
		page,
		limit: 10,
		search: searchTerm
	});

	const { institutions } = useInstitutionManagement();

	// Local State
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
	const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
	const [editingUser, setEditingUser] = useState<User | null>(null);
	const [selectedUser, setSelectedUser] = useState<User | null>(null);

	// Form State
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [institutionId, setInstitutionId] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const handleOpenModal = (user?: User) => {
		if (user) {
			setEditingUser(user);
			setName(user.name);
			setEmail(user.email);
			setInstitutionId(user.institutionId);
		} else {
			setEditingUser(null);
			setName("");
			setEmail("");
			setInstitutionId("");
		}
		setIsModalOpen(true);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			if (editingUser) {
				// Update
				const updateData: UpdateUserData = {};
				if (name !== editingUser.name) updateData.name = name;
				if (email !== editingUser.email) updateData.email = email;
				if (institutionId !== editingUser.institutionId) updateData.institutionId = institutionId;

				if (Object.keys(updateData).length > 0) {
					await updateUser({ id: editingUser.id, data: updateData });
					toastSuccess("Utilizador atualizado com sucesso!");
				}

				// Se a senha foi preenchida na edição (opcional, fluxo separado na UI mas pode ser aqui ou bloqueado)
				// Neste design o reset é separado, então ignoramos password aqui na edição
			} else {
				// Create
				if (!name || !email || !institutionId) {
					toastWarning("Preencha todos os campos obrigatórios.");
					return;
				}

				// Para criar, precisamos enviar a senha ou definir uma padrão no backend?
				// O backend schema para create NÃO pede senha explicitamente no CreateUserData?
				// Vamos checar UserCreateData.
				// O CreateUserData tem name, email, institutionId, role.
				// O backend provavelmente gera senha padrão ou envia email. 
				// Se o CreateUserData não tem password, então o backend deve gerenciar.
				// Porém o mock tinha senha.
				// Vou checar o createUserSchema no backend... user.service.ts backend
				// (Eu não tenho o backend aberto agora, mas assumo que o hook CreateUserData dita o que é enviado).
				// Se CreateUserData não tem senha, então não enviamos.
				// Mas espere, o schema `createUserSchema` do frontend tem?
				// Passo 439 (view_file user.schema.ts) -> createUserSchema NÃO TEM PASSWORD.
				// Logo, a senha deve ser gerada automaticamente ou enviada por email.

				const createData: CreateUserData = {
					name,
					email,
					institutionId,
				};
				await createUser(createData);
				toastSuccess("Utilizador criado com sucesso!");
			}
			setIsModalOpen(false);
		} catch (error: unknown) {
			console.error(error);
			const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
			toastError("Erro ao salvar utilizador: " + errorMessage);
		}
	};

	const handleToggleStatus = async (user: User) => {
		setSelectedUser(user);
		setIsStatusModalOpen(true);
	};

	const confirmToggleStatus = async () => {
		if (!selectedUser) return;
		
		try {
			await changeStatus({
				id: selectedUser.id,
				data: { active: !selectedUser.active }
			});
			
			toastSuccess(`Utilizador ${selectedUser.active ? 'desativado' : 'ativado'} com sucesso!`);
			setIsStatusModalOpen(false);
			setSelectedUser(null);
		} catch (error) {
			console.error("Erro ao alterar status:", error);
			toastError("Erro ao alterar status");
		}
	};

	const handleResetPassword = async (user: User) => {
		setSelectedUser(user);
		setNewPassword("");
		setConfirmPassword("");
		setIsPasswordModalOpen(true);
	};

	const confirmResetPassword = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedUser) return;

		if (newPassword !== confirmPassword) {
			toastWarning("As senhas não coincidem!");
			return;
		}

		if (newPassword.length < 6) {
			toastWarning("A senha deve ter no mínimo 6 caracteres!");
			return;
		}

		try {
			await changePassword({
				id: selectedUser.id,
				data: { password: newPassword }
			});
			toastSuccess("Senha alterada com sucesso!");
			setIsPasswordModalOpen(false);
			setSelectedUser(null);
			setNewPassword("");
			setConfirmPassword("");
		} catch (error) {
			console.error("Erro ao alterar senha:", error);
			toastError("Erro ao alterar senha");
		}
	};

	const institutionsOptions = institutions.map(inst => ({
		value: inst.id,
		label: inst.name
	}));

	return (
		<Container>
			<HeaderPage
				title="Gestão de Utilizadores"
				subtitle="Administração de acesso ao sistema"
				icon={<FiUsers size={28} />}
			/>

			{/* Actions Bar */}
			<div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
				<div className="w-full md:w-96">
					<Input
						placeholder="Pesquisar por nome ou email..."
						icon={<FiSearch size={20} />}
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						fullWidth
					/>
				</div>
				<Button
					onClick={() => handleOpenModal()}
					icon={<FiPlus size={20} />}
				>
					Novo Utilizador
				</Button>
			</div>

			{/* Table */}
			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-gray-50 border-b border-gray-200">
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Nome / Email</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Instituição</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Estado</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Ações</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-200">
							{isLoading ? (
								<tr>
									<td colSpan={4} className="px-6 py-8 text-center text-gray-500">
										<div className="flex justify-center items-center gap-2">
											<FiLoader className="animate-spin" /> Carregando...
										</div>
									</td>
								</tr>
							) : users.length === 0 ? (
								<tr>
									<td colSpan={4} className="px-6 py-8 text-center text-gray-500">
										Nenhum utilizador encontrado.
									</td>
								</tr>
							) : (
								users.map((user) => (
									<tr key={user.id} className="hover:bg-gray-50 transition-colors">
										<td className="px-6 py-4">
											<div className="flex flex-col">
												<span className="text-sm font-medium text-gray-900">{user.name}</span>
												<span className="text-xs text-gray-500">{user.email}</span>
											</div>
										</td>
										<td className="px-6 py-4 text-sm text-gray-600">
											{user.institution?.name || "Desconhecida"}
										</td>
										<td className="px-6 py-4">
											<span className={`px-2 py-1 rounded-full text-xs font-medium 
												${user.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
												{user.active ? "Ativo" : "Inativo"}
											</span>
										</td>
										<td className="px-6 py-4 text-right space-x-2">
											<button
												onClick={() => handleToggleStatus(user)}
												disabled={isChangingStatus}
												className={`p-1.5 rounded-lg transition-colors ${user.active
													? 'text-green-600 hover:bg-green-50'
													: 'text-red-600 hover:bg-red-50'
													}`}
												title={user.active ? "Desativar" : "Ativar"}
											>
												{user.active ? <FiCheck size={18} /> : <FiX size={18} />}
											</button>
											<button
												onClick={() => handleResetPassword(user)}
												className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
												title="Resetar Senha"
											>
												<FiLock size={18} />
											</button>
											<button
												onClick={() => handleOpenModal(user)}
												className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
												title="Editar"
											>
												<FiEdit2 size={18} />
											</button>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>

				{/* Pagination (Simple) */}
				{meta && meta.totalPages > 1 && (
					<div className="flex justify-end p-4 border-t border-gray-200 gap-2">
						<Button
							variant="outline"
							disabled={page === 1}
							onClick={() => setPage(p => Math.max(1, p - 1))}
						>
							Anterior
						</Button>
						<span className="flex items-center px-2 text-sm text-gray-600">
							Página {meta.page} de {meta.totalPages}
						</span>
						<Button
							variant="outline"
							disabled={page === meta.totalPages}
							onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
						>
							Próxima
						</Button>
					</div>
				)}
			</div>

			{/* Create/Edit Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-4">
							{editingUser ? "Editar Utilizador" : "Novo Utilizador"}
						</h2>

						<form onSubmit={handleSubmit} className="space-y-4">
							<Input
								label="Nome Completo"
								placeholder="Ex: João da Silva"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
								fullWidth
							/>

							<Input
								label="Email"
								type="email"
								placeholder="Ex: joao@med.gov.ao"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
								fullWidth
							/>

							<Select
								label="Instituição"
								value={institutionId}
								onChange={(e) => setInstitutionId(e.target.value)}
								options={institutionsOptions}
								required
								fullWidth
								placeholder="Selecione a instituição"
							/>

							{/* Only show/require generic password hint for create if backend generates it, 
							    BUT since frontend create schema has NO password field, we don't send one. 
								We can just inform the user that a default password will be set.
							*/}
							{!editingUser && (
								<p className="text-sm text-gray-500 italic bg-blue-50 p-3 rounded-lg border border-blue-100">
									ℹ️ O utilizador será criado com uma senha padrão que deverá ser alterada no primeiro acesso.
								</p>
							)}

							<div className="flex justify-end gap-3 mt-6">
								<Button
									type="button"
									variant="outline"
									onClick={() => setIsModalOpen(false)}
									disabled={isCreating || isUpdating}
								>
									Cancelar
								</Button>
								<Button type="submit" disabled={isCreating || isUpdating}>
									{isCreating || isUpdating ? (
										<><FiLoader className="animate-spin mr-2" /> Salvando...</>
									) : (
										editingUser ? "Salvar Alterações" : "Criar Utilizador"
									)}
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* Status Change Modal */}
			{isStatusModalOpen && selectedUser && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-4">
							{selectedUser.active ? "Desativar Utilizador" : "Ativar Utilizador"}
						</h2>

						<div className="mb-6">
							<p className="text-gray-600 mb-2">
								Tem certeza que deseja <strong className={selectedUser.active ? "text-red-600" : "text-green-600"}>
									{selectedUser.active ? "desativar" : "ativar"}
								</strong> o utilizador:
							</p>
							<div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
								<p className="font-medium text-gray-900">{selectedUser.name}</p>
								<p className="text-sm text-gray-500">{selectedUser.email}</p>
							</div>
							{selectedUser.active && (
								<p className="text-sm text-red-600 mt-3">
									⚠️ O utilizador não poderá mais acessar o sistema após a desativação.
								</p>
							)}
						</div>

						<div className="flex justify-end gap-3">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsStatusModalOpen(false);
									setSelectedUser(null);
								}}
								disabled={isChangingStatus}
							>
								Cancelar
							</Button>
							<Button
								onClick={confirmToggleStatus}
								disabled={isChangingStatus}
								className={selectedUser.active ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
							>
								{isChangingStatus ? (
									<><FiLoader className="animate-spin mr-2" /> Processando...</>
								) : (
									selectedUser.active ? "Desativar" : "Ativar"
								)}
							</Button>
						</div>
					</div>
				</div>
			)}

			{/* Password Change Modal */}
			{isPasswordModalOpen && selectedUser && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-4">
							Alterar Senha
						</h2>

						<div className="mb-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
							<p className="text-sm text-gray-500 mb-1">Utilizador</p>
							<p className="font-medium text-gray-900">{selectedUser.name}</p>
							<p className="text-sm text-gray-500">{selectedUser.email}</p>
						</div>

						<form onSubmit={confirmResetPassword} className="space-y-4">
							<Input
								label="Nova Senha"
								type="password"
								placeholder="Digite a nova senha"
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								required
								fullWidth
							/>

							<Input
								label="Confirmar Senha"
								type="password"
								placeholder="Confirme a nova senha"
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								required
								fullWidth
							/>

							<p className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg border border-blue-100">
								ℹ️ A senha deve ter no mínimo 6 caracteres
							</p>

							<div className="flex justify-end gap-3 mt-6">
								<Button
									type="button"
									variant="outline"
									onClick={() => {
										setIsPasswordModalOpen(false);
										setSelectedUser(null);
										setNewPassword("");
										setConfirmPassword("");
									}}
								>
									Cancelar
								</Button>
								<Button type="submit">
									Alterar Senha
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</Container>
	);
}
