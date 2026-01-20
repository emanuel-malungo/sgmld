import { FiMail, FiArrowLeft, FiBook } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function ForgotPassword() {
	const navigate = useNavigate();

	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 px-6 py-12">
			<div className="w-full max-w-md">
				{/* Logo */}
				<div className="flex items-center justify-center gap-3 mb-10">
					<div className="w-14 h-14 bg-linear-to-br from-[#1e3a5f] to-[#2d5a87] rounded-xl flex items-center justify-center">
						<FiBook className="w-7 h-7 text-white" />
					</div>
					<div>
						<h1 className="text-2xl font-bold text-gray-800">SGMLD</h1>
						<p className="text-gray-500 text-xs">Material Lectivo</p>
					</div>
				</div>

				{/* Cabeçalho */}
				<div className="text-center mb-8">
					<h2 className="text-3xl font-bold text-gray-800 mb-2">
						Recuperar Senha
					</h2>
					<p className="text-gray-500">
						Insira seu email para receber instruções de recuperação
					</p>
				</div>

				{/* Formulário */}
				<form className="space-y-6">
					<div>
						<label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
							Email
						</label>
						<div className="relative">
							<div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
								<FiMail className="w-5 h-5 text-gray-400" />
							</div>
							<input
								id="email"
								type="email"
								placeholder="seu.email@med.gov.ao"
								className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1e3a5f] bg-white transition-all duration-200"
							/>
						</div>
					</div>

					<button
						type="submit"
						className="w-full py-4 px-6 bg-linear-to-r from-[#1e3a5f] to-[#2d5a87] hover:from-[#2d5a87] hover:to-[#3d6a97] text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
					>
						Enviar Instruções
					</button>
				</form>

				{/* Voltar ao login */}
				<div className="mt-8 text-center">
					<button
						type="button"
						onClick={() => navigate('/auth/login')}
						className="inline-flex items-center gap-2 text-[#1e3a5f] hover:text-[#2d5a87] font-medium transition-colors"
					>
						<FiArrowLeft className="w-4 h-4" />
						Voltar ao login
					</button>
				</div>
			</div>
		</div>
	);
}
