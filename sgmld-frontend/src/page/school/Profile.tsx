import { useState } from "react";
import Container from "../../components/layout/school/Container";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import { FiUser, FiLock, FiShield, FiSave, FiInfo } from "react-icons/fi";
import { useSchoolProfile } from "../../hooks/school/useSchoolProfile";
import { toastError } from "../../utils/toast.utils";

export default function SchoolProfile() {
	const { profile, isLoading, changePassword, isChangingPassword } = useSchoolProfile();

	const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });

	const handlePasswordChange = async (e: React.FormEvent) => {
		e.preventDefault();
		if (passwords.new !== passwords.confirm) {
			toastError("A nova senha e a confirmação não coincidem.");
			return;
		}

		try {
			await changePassword({
				current: passwords.current,
				new: passwords.new
			});
			// Limpar formulário em caso de sucesso
			setPasswords({ current: "", new: "", confirm: "" });
		} catch (error) {
			// Erro já tratado no hook (toast)
			console.error(error);
		}
	};

	if (isLoading) {
		return (
			<Container>
				<div className="flex items-center justify-center h-full min-h-[400px]">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6097B4]"></div>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<div className="mb-8">
				<h1 className="text-2xl font-bold text-gray-900">Perfil da Escola</h1>
				<p className="text-gray-500">Informações institucionais e segurança</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* School Info Card */}
				<div className="lg:col-span-2 space-y-6">
					<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
						<h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
							<FiInfo className="text-[#6097B4]" /> Dados Institucionais
						</h2>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Nome da Escola</label>
								<p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{profile?.name || '-'}</p>
							</div>
							<div>
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Código Institucional</label>
								<p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{profile?.code || '-'}</p>
							</div>
							<div>
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Província</label>
								<p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{profile?.province || '-'}</p>
							</div>
							<div>
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Município</label>
								<p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{profile?.municipality || '-'}</p>
							</div>
						</div>

						<div className="mt-6 pt-6 border-t border-gray-100">
							<div className="flex items-center gap-3">
								<div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
									<FiUser />
								</div>
								<div>
									<p className="text-sm font-medium text-gray-900">{profile?.director || '-'}</p>
									<p className="text-xs text-gray-500">{profile?.email || '-'}</p>
								</div>
								<span className="ml-auto px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">Conta Ativa</span>
							</div>
						</div>
					</div>
				</div>

				{/* Security Card */}
				<div>
					<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
						<h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
							<FiShield className="text-[#6097B4]" /> Segurança
						</h2>

						<form onSubmit={handlePasswordChange} className="space-y-4">
							<Input
								label="Senha Atual"
								type="password"
								icon={<FiLock />}
								value={passwords.current}
								onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
								required
								fullWidth
							/>
							<Input
								label="Nova Senha"
								type="password"
								icon={<FiLock />}
								value={passwords.new}
								onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
								required
								fullWidth
							/>
							<Input
								label="Confirmar Nova Senha"
								type="password"
								icon={<FiLock />}
								value={passwords.confirm}
								onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
								required
								fullWidth
							/>

							<Button
								type="submit"
								fullWidth
								className="mt-4 bg-[#6097B4] hover:bg-[#4a7a94] text-white"
								icon={<FiSave />}
								disabled={isChangingPassword}
								loading={isChangingPassword}
							>
								Atualizar Senha
							</Button>
						</form>
					</div>
				</div>
			</div>
		</Container>
	);
}
