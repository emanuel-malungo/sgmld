import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLoader } from 'react-icons/fi';
import systemIcon from '../../assets/images/icon.png';
import bgImage from '../../assets/images/student.jpg';
import { authService } from '../../services/auth.service';

// ==================================
// SCHEMA DE VALIDAÇÃO
// ==================================

const loginSchema = z.object({
	email: z
		.string()
		.min(1, 'O email é obrigatório')
		.email('Digite um email válido'),
	password: z
		.string()
		.min(1, 'A senha é obrigatória')
		.min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ==================================
// COMPONENTE LOGIN
// ==================================

export default function Login() {
	const navigate = useNavigate();
	const { login, isLoading } = useAuth();
	const [showPassword, setShowPassword] = useState(false);
	const [apiError, setApiError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: '',
			password: '',
		},
	});

	const onSubmit = async (data: LoginFormData) => {
		setApiError(null);

		try {
			await login(data);

			const user = authService.getStoredUser();

			if (user?.institution.type === 'MINISTRY') {
				navigate('/ministry/dashboard');
			} else if (user?.institution.type === 'PROVINCIAL') {
				navigate('/province/dashboard');
			} else if (user?.institution.type === 'MUNICIPAL') {
				navigate('/municipality/dashboard');
			} else if (user?.institution.type === 'SCHOOL') {
				navigate('/school/dashboard');
			} else {
				navigate('/ministry/dashboard');
			}
		} catch (error) {
			if (error instanceof Error) {
				setApiError(error.message || 'Credenciais inválidas. Tente novamente.');
			} else {
				setApiError('Ocorreu um erro inesperado. Tente novamente.');
			}
		}
	};


	return (
		<div className="min-h-screen flex">
			{/* Lado Esquerdo - Branding */}
			<div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
				{/* Imagem de fundo */}
				<div
					className="absolute inset-0 bg-cover bg-center bg-no-repeat"
					style={{ backgroundImage: `url(${bgImage})` }}
				/>
				{/* Overlay escuro */}
				<div className="absolute inset-0 bg-gradient-to-br from-[#1e3a5f]/90 via-[#2d5a87]/85 to-[#1e3a5f]/90" />

				{/* Conteúdo */}
				<div className="relative z-10 flex flex-col justify-center items-center w-full px-12">
					{/* Logo e título */}
					<div className="flex items-center gap-4 mb-12">
						<div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center p-2">
							<img src={systemIcon} alt="SGMLD" className="w-full h-full object-contain" />
						</div>
						<div>
							<h1 className="text-4xl font-bold text-white tracking-tight">SGMLD</h1>
							<p className="text-blue-200 text-sm">Sistema de Gestão de Material Lectivo e Didático</p>
						</div>
					</div>

					{/* Descrição */}
					<div className="text-center max-w-md">
						<h2 className="text-2xl font-semibold text-white mb-4">
							Bem-vindo ao Sistema Nacional
						</h2>
						<p className="text-blue-100/80 leading-relaxed">
							Plataforma centralizada para gestão e distribuição de material
							lectivo em todo o território nacional. Acompanhe pedidos,
							entregas e stock em tempo real.
						</p>
					</div>
				</div>

				{/* Rodapé */}
				<div className="absolute bottom-8 left-0 right-0 text-center">
					<p className="text-blue-200/60 text-sm">
						© 2025 Ministério da Educação de Angola
					</p>
				</div>
			</div>

			{/* Lado Direito - Formulário de Login */}
			<div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 px-6 py-12">
				<div className="w-full max-w-md">
					{/* Logo mobile */}
					<div className="lg:hidden flex items-center justify-center gap-3 mb-10">
						<img src={systemIcon} alt="SGMLD" className="w-16 h-16" />
						<div>
							<h1 className="text-2xl font-bold text-gray-800">SGMLD</h1>
							<p className="text-gray-500 text-xs">Material Lectivo</p>
						</div>
					</div>

					{/* Cabeçalho do formulário com ícone */}
					<div className="text-center mb-8">
						<div className="hidden lg:flex justify-center mb-4">
							<img src={systemIcon} alt="SGMLD" className="w-20 h-20" />
						</div>
						<h2 className="text-3xl font-bold text-gray-800 mb-2">
							Entrar na Conta
						</h2>
						<p className="text-gray-500">
							Insira suas credenciais para acessar o sistema
						</p>
					</div>

					{/* Mensagem de erro da API */}
					{apiError && (
						<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
							<p className="text-red-600 text-sm text-center">{apiError}</p>
						</div>
					)}

					{/* Formulário */}
					<form
						onSubmit={(e) => {
							e.preventDefault();
							handleSubmit(onSubmit)(e);
						}}
						className="space-y-6"
					>
						{/* Campo Email */}
						<div>
							<label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
								Email
							</label>
							<div className="relative">
								<div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
									<FiMail className={`w-5 h-5 ${errors.email ? 'text-red-400' : 'text-gray-400'}`} />
								</div>
								<input
									id="email"
									type="email"
									autoComplete="email"
									placeholder="seu.email@med.gov.ao"
									className={`
										w-full pl-12 pr-4 py-3.5 
										border rounded-xl
										text-gray-800 placeholder-gray-400
										transition-all duration-200
										focus:outline-none focus:ring-2 focus:ring-offset-0
										${errors.email
											? 'border-red-300 focus:border-red-500 focus:ring-red-200 bg-red-50/50'
											: 'border-gray-200 focus:border-[#1e3a5f] focus:ring-blue-100 bg-white'
										}
									`}
									{...register('email')}
								/>
							</div>
							{errors.email && (
								<p className="mt-2 text-sm text-red-500 flex items-center gap-1">
									<span className="w-1 h-1 bg-red-500 rounded-full"></span>
									{errors.email.message}
								</p>
							)}
						</div>

						{/* Campo Senha */}
						<div>
							<label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
								Senha
							</label>
							<div className="relative">
								<div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
									<FiLock className={`w-5 h-5 ${errors.password ? 'text-red-400' : 'text-gray-400'}`} />
								</div>
								<input
									id="password"
									type={showPassword ? 'text' : 'password'}
									autoComplete="current-password"
									placeholder="••••••••"
									className={`
										w-full pl-12 pr-12 py-3.5 
										border rounded-xl
										text-gray-800 placeholder-gray-400
										transition-all duration-200
										focus:outline-none focus:ring-2 focus:ring-offset-0
										${errors.password
											? 'border-red-300 focus:border-red-500 focus:ring-red-200 bg-red-50/50'
											: 'border-gray-200 focus:border-[#1e3a5f] focus:ring-blue-100 bg-white'
										}
									`}
									{...register('password')}
								/>
								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									className="absolute inset-y-0 right-0 pr-4 flex items-center"
								>
									{showPassword ? (
										<FiEyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600 transition-colors" />
									) : (
										<FiEye className="w-5 h-5 text-gray-400 hover:text-gray-600 transition-colors" />
									)}
								</button>
							</div>
							{errors.password && (
								<p className="mt-2 text-sm text-red-500 flex items-center gap-1">
									<span className="w-1 h-1 bg-red-500 rounded-full"></span>
									{errors.password.message}
								</p>
							)}
						</div>

						{/* Link Esqueceu a Senha */}
						<div className="flex justify-end">
							<button
								type="button"
								onClick={() => navigate('/auth/forgot-password')}
								className="text-sm text-[#1e3a5f] hover:text-[#2d5a87] font-medium transition-colors"
							>
								Esqueceu a senha?
							</button>
						</div>

						{/* Botão de Login */}
						<button
							type="submit"
							disabled={isLoading}
							className={`
								w-full py-4 px-6
								bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87]
								hover:from-[#2d5a87] hover:to-[#3d6a97]
								text-white font-semibold
								rounded-xl
								transition-all duration-300
								transform hover:scale-[1.02] active:scale-[0.98]
								focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:ring-offset-2
								shadow-lg hover:shadow-xl
								disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none
								flex items-center justify-center gap-2
							`}
						>
							{isLoading ? (
								<>
									<FiLoader className="w-5 h-5 animate-spin" />
									<span>Entrando...</span>
								</>
							) : (
								<span>Entrar</span>
							)}
						</button>
					</form>

					{/* Ajuda */}
					<div className="mt-10 text-center">
						<p className="text-gray-500 text-sm">
							Problemas para acessar? {' '}
							<a
								href="mailto:suporte@med.gov.ao"
								className="text-[#1e3a5f] hover:text-[#2d5a87] font-medium transition-colors"
							>
								Contacte o suporte
							</a>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
