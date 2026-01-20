
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Container from "../../components/layout/municipality/Container";
import {
	HiOutlineUser,
	HiOutlineBuildingOffice2,
	HiOutlineShieldCheck,
	HiOutlineArrowRightOnRectangle,
	HiOutlineExclamationCircle,
	HiOutlineXMark,
} from "react-icons/hi2";
import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useMunicipalityProfile, useUpdateMunicipalityPassword, useUpdateMunicipalityProfile } from "../../hooks/municipality/useMunicipalityProfile";
import { toastSuccess, toastError } from "../../utils/toast.utils";
import Input from "../../components/common/form/Input";

export default function Profile() {
	const { logout } = useAuth();
	const { data: profile, isLoading, isError } = useMunicipalityProfile();
	const updatePasswordMutation = useUpdateMunicipalityPassword();
	const updateProfileMutation = useUpdateMunicipalityProfile();

	const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
	const [passwordForm, setPasswordForm] = useState({
		password: '',
		newPassword: '',
		confirmPassword: '',
	});
	const [passwordError, setPasswordError] = useState('');

	const [formData, setFormData] = useState({
		name: '',
		email: ''
	});

	useEffect(() => {
		if (profile) {
			setFormData({
				name: profile.name,
				email: profile.email
			});
		}
	}, [profile]);

	const handleSaveProfile = async () => {
		try {
			await updateProfileMutation.mutateAsync(formData);
			toastSuccess('Perfil atualizado com sucesso!');
		} catch (error: any) {
			const msg = error?.response?.data?.message || 'Erro ao atualizar perfil.';
			toastError(msg);
		}
	};

	const handlePasswordChange = async (e: React.FormEvent) => {
		e.preventDefault();
		setPasswordError('');

		if (passwordForm.newPassword !== passwordForm.confirmPassword) {
			setPasswordError('As novas senhas não coincidem');
			return;
		}

		if (passwordForm.newPassword.length < 6) {
			setPasswordError('A nova senha deve ter pelo menos 6 caracteres');
			return;
		}

		try {
			await updatePasswordMutation.mutateAsync({
				password: passwordForm.password,
				newPassword: passwordForm.newPassword,
			});
			toastSuccess('Senha atualizada com sucesso!');
			setIsPasswordModalOpen(false);
			setPasswordForm({ password: '', newPassword: '', confirmPassword: '' });
		} catch (error: any) {
			// Extract error message if available
			const msg = error?.response?.data?.message || 'Erro ao atualizar senha.';
			toastError(msg);
		}
	};

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Perfil Institucional"
					subtitle="Gerencie os dados da Delegação Municipal e do utilizador"
					breadcrumbs={[{ label: "Município" }, { label: "Perfil" }]}
					icon={<HiOutlineUser size={24} />}
				/>
				<div className="flex justify-center items-center h-64">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#689B93]"></div>
				</div>
			</Container>
		);
	}

	if (isError || !profile) {
		return (
			<Container>
				<HeaderPage
					title="Perfil Institucional"
					subtitle="Gerencie os dados da Delegação Municipal e do utilizador"
					breadcrumbs={[{ label: "Município" }, { label: "Perfil" }]}
					icon={<HiOutlineUser size={24} />}
				/>
				<div className="flex flex-col items-center justify-center h-64 text-red-600">
					<HiOutlineExclamationCircle size={48} className="mb-2" />
					<p>Erro ao carregar perfil. Tente novamente mais tarde.</p>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Perfil Institucional"
				subtitle="Gerencie os dados da Delegação Municipal e do utilizador"
				breadcrumbs={[{ label: "Município" }, { label: "Perfil" }]}
				icon={<HiOutlineUser size={24} />}
			/>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Left Column: Institutional Data (Read-only) */}
				<div className="lg:col-span-2 space-y-6">
					<Card
						title="Dados Institucionais"
						icon={<HiOutlineBuildingOffice2 size={20} />}
						subtitle="Informações oficiais da Delegação Municipal (Somente Leitura)"
					>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<label className="block text-sm font-medium text-gray-500 mb-1">
									Nome da Delegação
								</label>
								<div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-medium">
									{profile.institution.name}
								</div>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-500 mb-1">
									Tipo de Instituição
								</label>
								<div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-medium">
									{profile.institution.type}
								</div>
							</div>
						</div>
					</Card>

					<Card
						title="Dados do Utilizador"
						icon={<HiOutlineUser size={20} />}
						subtitle="Informações do seu perfil de acesso"
						footer={
							<div className="flex justify-end gap-3">
								<Button
									className="bg-[#689B93] hover:bg-[#55827b] text-white border-none"
									onClick={handleSaveProfile}
									disabled={updateProfileMutation.isPending}
								>
									{updateProfileMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
								</Button>
							</div>
						}
					>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Nome Completo
								</label>
								<input
									type="text"
									value={formData.name}
									onChange={(e) => setFormData({ ...formData, name: e.target.value })}
									className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#689B93] focus:border-transparent"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">
									E-mail
								</label>
								<input
									type="email"
									value={formData.email}
									onChange={(e) => setFormData({ ...formData, email: e.target.value })}
									className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#689B93] focus:border-transparent"
								/>
							</div>
						</div>
					</Card>
				</div>

				{/* Right Column: Security & Preferences */}
				<div className="lg:col-span-1 space-y-6">
					<Card
						title="Segurança"
						icon={<HiOutlineShieldCheck size={20} />}
					>
						<div className="space-y-4">
							<Button
								variant="outline"
								fullWidth
								className="border-gray-300 justify-start"
								onClick={() => setIsPasswordModalOpen(true)}
							>
								Alterar Senha
							</Button>
						</div>
					</Card>

					<Button
						variant="outline"
						fullWidth
						icon={<HiOutlineArrowRightOnRectangle size={20} />}
						className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
						onClick={logout}
					>
						Terminar Sessão
					</Button>
				</div>
			</div>

			{/* Modal Alterar Senha */}
			{isPasswordModalOpen && (
				<div className="fixed inset-0 z-50 overflow-y-auto">
					{/* Overlay */}
					<div
						className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
						onClick={() => setIsPasswordModalOpen(false)}
					/>

					<div className="flex min-h-full items-center justify-center p-4">
						<div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
							<div className="flex items-center justify-between mb-6">
								<h3 className="text-lg font-medium leading-6 text-gray-900">
									Alterar Senha
								</h3>
								<button
									onClick={() => setIsPasswordModalOpen(false)}
									className="text-gray-400 hover:text-gray-500"
								>
									<HiOutlineXMark size={24} />
								</button>
							</div>

							<form onSubmit={handlePasswordChange} className="space-y-4">
								<Input
									label="Senha Atual"
									type="password"
									value={passwordForm.password}
									onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })}
									required
								/>
								<Input
									label="Nova Senha"
									type="password"
									value={passwordForm.newPassword}
									onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
									required
								/>
								<Input
									label="Confirmar Nova Senha"
									type="password"
									value={passwordForm.confirmPassword}
									onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
									error={passwordError}
									required
								/>

								<div className="mt-8 flex justify-end gap-3">
									<Button
										type="button"
										variant="outline"
										onClick={() => setIsPasswordModalOpen(false)}
										className="border-gray-300"
									>
										Cancelar
									</Button>
									<Button
										type="submit"
										className="bg-[#689B93] hover:bg-[#55827b] text-white"
										disabled={updatePasswordMutation.isPending}
									>
										{updatePasswordMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
									</Button>
								</div>
							</form>
						</div>
					</div>
				</div>
			)}
		</Container>
	);
}
