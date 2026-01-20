import { FiBell, FiSettings, FiUser } from "react-icons/fi";
import Button from "../../common/form/Button";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useProvinceAlerts } from "../../../hooks/province/useProvinceAlerts";

export default function Header() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const { data: alerts } = useProvinceAlerts();

	const unreadCount = alerts?.length || 0;

	return (
		<header className="bg-white border-b border-gray-200 px-6 py-4">
			<div className="flex items-center justify-between">
				<div></div>

				<div className="flex items-center gap-4">
					<div className="relative">
						<Button
							variant="outline"
							size="sm"
							icon={<FiBell size={20} />}
							title="Notificações"
							aria-label="Notificações"
							className="p-2! border-0! hover:bg-gray-50! hover:text-[#163F5E]!"
							onClick={() => navigate('province/alerts')}
						>
							{""}
						</Button>
						{unreadCount > 0 && (
							<span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white shadow-sm pointer-events-none translate-x-1/4 -translate-y-1/4">
								{unreadCount > 9 ? '+9' : unreadCount}
							</span>
						)}
					</div>

					<Button
						variant="outline"
						size="sm"
						icon={<FiSettings size={20} />}
						title="Configurações"
						aria-label="Configurações"
						className="p-2! border-0! hover:bg-gray-50! hover:text-[#163F5E]!"
						onClick={() => navigate('province/profile')}
					>
						{""}
					</Button>

					<div className="flex items-center gap-3 pl-4 border-l border-gray-200">
						<div className="text-right">
							<p className="text-sm font-medium text-gray-800">{user?.name || 'Utilizador'}</p>
							<p className="text-xs text-gray-500">{user?.institution?.type || 'Província'}</p>
						</div>
						<div className="w-10 h-10 bg-[#163F5E] rounded-full flex items-center justify-center">
							<FiUser size={20} className="text-white" />
						</div>
					</div>
				</div>
			</div>
		</header>
	);
}
