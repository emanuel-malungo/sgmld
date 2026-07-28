import { NavLink } from "react-router-dom";
import icon from "../../../assets/images/icon.png";
import Button from "../../common/form/Button";
import {
	HiOutlineSquares2X2,
	HiOutlineBell,
	HiOutlineBuildingOffice,
	HiOutlineCube,
	HiOutlineChartPie,
	HiOutlineClipboardDocumentCheck,
	HiOutlineArchiveBox,
	HiOutlineTruck,
	HiOutlineUsers,
	HiOutlineBookOpen,
	HiOutlineArrowRightOnRectangle,
	HiOutlineUser
} from "react-icons/hi2";
import { useAuth } from "../../../hooks/useAuth";

export default function Sidebar() {
	const { logout } = useAuth();

	const menuItems = [
		// 1️⃣ Visão geral
		{ name: "Dashboard", path: "/ministry/dashboard", icon: HiOutlineSquares2X2 },

		// 2️⃣ Atenção imediata
		{ name: "Alertas", path: "/ministry/alerts", icon: HiOutlineBell },

		// 3️⃣ Estrutura institucional
		{ name: "Instituições", path: "/ministry/institutions", icon: HiOutlineBuildingOffice },
		{ name: "Usuários", path: "/ministry/users", icon: HiOutlineUsers },

		// 4️⃣ Operação principal
		{ name: "Pedidos", path: "/ministry/requests", icon: HiOutlineClipboardDocumentCheck },
		{ name: "Lotes", path: "/ministry/lots", icon: HiOutlineCube },
		{ name: "Rastreamento", path: "/ministry/tracking", icon: HiOutlineTruck },
		{ name: "Estoque", path: "/ministry/stock", icon: HiOutlineArchiveBox },

		// 5️⃣ Padronização
		{ name: "Catálogos", path: "/ministry/catalogs", icon: HiOutlineBookOpen },

		// 6️⃣ Análise estratégica
		{ name: "Relatórios", path: "/ministry/reports", icon: HiOutlineChartPie },
		{ name: "Perfil", path: "/ministry/profile", icon: HiOutlineUser },
	];


	return (
		<aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">
			{/* Header */}
			<div className="px-4 py-4 border-b border-gray-200">
				<div className="flex  items-center justify-center gap-3">
					<img src={icon} alt="Logo" className="w-16" />
					<div>
						<span className="inline-block px-3 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded-full">
							Ministério
						</span>
					</div>
				</div>
			</div>

			{/* Navigation Menu */}
			<nav className="flex-1 overflow-y-auto py-4">
				<ul className="space-y-1 px-3">
					{menuItems.map((item) => (
						<li key={item.path}>
							<NavLink
								to={item.path}
								className={({ isActive }) =>
									`flex items-center gap-3 py-3 px-4 text-sm font-medium transition-all rounded-xl relative overflow-hidden group ${isActive
										? "bg-[#A49788]/10 text-[#A49788]"
										: "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
									}`
								}
							>
								{({ isActive }) => (
									<>
										<item.icon
											size={20}
											className={`transition-colors ${isActive ? "text-[#A49788]" : "text-gray-400 group-hover:text-gray-600"}`}
										/>
										<span>{item.name}</span>
										{isActive && (
											<div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#A49788] rounded-r-full" />
										)}
									</>
								)}
							</NavLink>
						</li>
					))}
				</ul>
			</nav>

			{/* Footer */}
			<div className="px-3 py-4 border-t border-gray-200">
				<Button
					onClick={logout}
					variant="outline"
					size="md"
					fullWidth
					icon={<HiOutlineArrowRightOnRectangle size={20} />}
					className="border-0! text-gray-600! hover:text-red-600! hover:bg-red-50!"
				>
					Sair
				</Button>
			</div>
		</aside>
	);
}