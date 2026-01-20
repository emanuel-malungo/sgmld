import { FiBell, FiSettings, FiUser } from "react-icons/fi";
import Button from "../../common/form/Button";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useMunicipalityAlerts } from "../../../hooks/municipality/useMunicipalityAlerts";

export default function Header() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const { alerts } = useMunicipalityAlerts();

	const activeAlertsCount = alerts?.filter(a => !a.resolved).length || 0;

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
							className="p-2! border-0! hover:bg-gray-50! hover:text-[#689B93]!"
							onClick={() => navigate("/municipality/alerts")}
						>
							{""}
						</Button>
						{activeAlertsCount > 0 && (
							<span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
								{activeAlertsCount > 9 ? '9+' : activeAlertsCount}
							</span>
						)}
					</div>

					<Button
						variant="outline"
						size="sm"
						icon={<FiSettings size={20} />}
						title="Configurações"
						aria-label="Configurações"
						className="p-2! border-0! hover:bg-gray-50! hover:text-[#689B93]!"
						onClick={() => navigate("/municipality/profile")}
					>
						{""}
					</Button>

					<div className="flex items-center gap-3 pl-4 border-l border-gray-200">
						<div className="text-right">
							<p className="text-sm font-medium text-gray-800">{user?.name || 'Utilizador'}</p>
							<p className="text-xs text-gray-500">{user?.institution?.type || 'Município'}</p>
						</div>
						<div className="w-10 h-10 bg-[#689B93] rounded-full flex items-center justify-center">
							<FiUser size={20} className="text-white" />
						</div>
					</div>
				</div>
			</div>
		</header>
	);
}
