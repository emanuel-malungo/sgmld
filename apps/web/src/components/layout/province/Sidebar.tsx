import { NavLink } from "react-router-dom";
import icon from "../../../assets/images/icon.png";
import Button from "../../common/form/Button";
import {
	HiOutlineSquares2X2,
	HiOutlineClipboardDocumentCheck,
	HiOutlineArchiveBox,
	HiOutlineTruck,
	HiOutlineArrowRightOnRectangle,
	HiOutlineUser,
	HiOutlineBuildingOffice,
	HiOutlineCube,
	HiOutlineChartPie,
	HiOutlineBell,
} from "react-icons/hi2";
import { useAuth } from "../../../hooks/useAuth";

export default function Sidebar() {
	const { logout } = useAuth();

	const menuItems = [
		// 1️⃣ Visão geral
		{ name: "Dashboard", path: "/province/dashboard", icon: HiOutlineSquares2X2 },

		// 2️⃣ Estrutura territorial
		{ name: "Municípios", path: "/province/municipalities", icon: HiOutlineBuildingOffice },

		// 3️⃣ Operações principais
		{ name: "Pedidos", path: "/province/requests", icon: HiOutlineClipboardDocumentCheck },
		{ name: "Lotes", path: "/province/lots", icon: HiOutlineCube },
		{ name: "Rastreamento", path: "/province/tracking", icon: HiOutlineTruck },
		{ name: "Recebimentos", path: "/province/deliveries", icon: HiOutlineArchiveBox },
		{ name: "Stock Provincial", path: "/province/stock", icon: HiOutlineArchiveBox },

		// 4️⃣ Monitoramento e análise
		{ name: "Alertas", path: "/province/alerts", icon: HiOutlineBell },
		{ name: "Relatórios", path: "/province/reports", icon: HiOutlineChartPie },

		// 5️⃣ Perfil
		{ name: "Perfil", path: "/province/profile", icon: HiOutlineUser },
	];

	return (
		<aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">
			{/* Header */}
			<div className="px-4 py-4 border-b border-gray-200">
				<div className="flex  items-center justify-center gap-3">
					<img src={icon} alt="Logo" className="w-16" />
					<div>
						<span className="inline-block px-3 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded-full">
							Província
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
										? "bg-[#163F5E]/10 text-[#163F5E]"
										: "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
									}`
								}
							>
								{({ isActive }) => (
									<>
										<item.icon
											size={20}
											className={`transition-colors ${isActive ? "text-[#163F5E]" : "text-gray-400 group-hover:text-gray-600"}`}
										/>
										<span>{item.name}</span>
										{isActive && (
											<div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#163F5E] rounded-r-full" />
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