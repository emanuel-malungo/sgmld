import StatCard from '../../components/common/StatCard';
import HeaderPage from '../../components/common/HeaderPage';
import Card from '../../components/common/Card';
import Container from '../../components/layout/municipality/Container';
import {
	HiOutlineAcademicCap,
	HiOutlineClipboardDocumentList,
	HiOutlineTruck,
	HiOutlineCube,
	HiOutlineExclamationTriangle,
	HiOutlineArrowRight,
} from "react-icons/hi2";
import { Link } from "react-router-dom";
import { useMunicipalityDashboard } from "../../hooks/municipality/useMunicipalityDashboard";

export default function Dashboard() {
	const { stats, isLoading } = useMunicipalityDashboard();

	if (isLoading) {
		return (
			<Container>
				<div className="p-8 text-center">Carregando dashboard...</div>
			</Container>
		);
	}

	const statsData = [
		{
			title: "Escolas",
			value: stats?.totalSchools?.toString() || "0",
			icon: <HiOutlineAcademicCap size={24} />,
			trend: "+2 novas esta semana",
			color: "bg-blue-500",
		},
		{
			title: "Pedidos Pendentes",
			value: stats?.pendingRequests?.toString() || "0",
			icon: <HiOutlineClipboardDocumentList size={24} />,
			trend: "Aguardando aprovação",
			color: "bg-orange-500",
		},
		{
			title: "Lotes em Trânsito",
			value: stats?.lotsInTransit?.toString() || "0",
			icon: <HiOutlineTruck size={24} />,
			trend: "Chegada prevista: 2 dias",
			color: "bg-purple-500",
		},
		{
			title: "Stock Municipal",
			value: stats?.totalStock?.toString() || "0", // Total items? Or distinct items? Backend returns count.
			icon: <HiOutlineCube size={24} />,
			trend: "Itens armazenados",
			color: "bg-green-500",
		},
	];

	return (
		<Container>
			<HeaderPage
				title="Visão Geral"
				subtitle="Monitorize o estado da distribuição escolar no município"
				breadcrumbs={[{ label: "Município" }, { label: "Dashboard" }]}
			/>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{statsData.map((stat, index) => (
					<StatCard
						key={index}
						title={stat.title}
						value={stat.value}
						icon={stat.icon}
						trend={stat.trend}
						color={stat.color}
					/>
				))}
			</div>

			{/* Recent Activity & Quick Actions */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* Recent Alerts */}
				<div className="lg:col-span-2">
					<div className="flex items-center justify-between mb-4">
						<h2 className="text-xl font-bold text-gray-800">Alertas Recentes</h2>
						<Link
							to="/municipality/alerts"
							className="text-primary hover:text-primary-dark text-sm font-medium flex items-center gap-1"
						>
							Ver todos <HiOutlineArrowRight />
						</Link>
					</div>
					<div className="grid gap-4">
						{stats?.recentAlerts && stats.recentAlerts.length > 0 ? (
							stats.recentAlerts.map((alert) => (
								<Card key={alert.id} padding="md">
									<div className="flex items-center gap-4">
										<div className={`p-2 rounded-full ${alert.severity === 'HIGH' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
											<HiOutlineExclamationTriangle size={20} />
										</div>
										<div className="flex-1">
											<h4 className="font-semibold text-gray-900">
												{alert.message}
											</h4>
											<p className="text-sm text-gray-500">
												{new Date(alert.createdAt).toLocaleDateString('pt-BR')}
											</p>
										</div>
										<Link
											to="/municipality/alerts"
											className="text-sm text-gray-400 hover:text-gray-600"
										>
											<HiOutlineArrowRight size={20} />
										</Link>
									</div>
								</Card>
							))
						) : (
							<div className="p-4 bg-white rounded shadow text-gray-500 text-center">
								Nenhum alerta recente.
							</div>
						)}
					</div>
				</div>

				{/* Quick Actions Actions - Keeping Static for now or linking to pages */}
				<div>
					<h2 className="text-xl font-bold text-gray-800 mb-4">
						Acesso Rápido
					</h2>
					<Card padding="md">
						<div className="space-y-4">
							<Link
								to="/municipality/requests"
								className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
							>
								<div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-200 transition-colors">
									<HiOutlineClipboardDocumentList size={20} />
								</div>
								<div>
									<h4 className="font-medium text-gray-900">
										Novo Pedido
									</h4>
									<p className="text-sm text-gray-500">
										Solicitar material à Província
									</p>
								</div>
							</Link>

							<Link
								to="/municipality/deliveries"
								className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
							>
								<div className="p-2 bg-green-100 text-green-600 rounded-lg group-hover:bg-green-200 transition-colors">
									<HiOutlineTruck size={20} />
								</div>
								<div>
									<h4 className="font-medium text-gray-900">
										Confirmar Entrega
									</h4>
									<p className="text-sm text-gray-500">
										Registar recebimento de lotes
									</p>
								</div>
							</Link>

							<Link
								to="/municipality/stock"
								className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
							>
								<div className="p-2 bg-purple-100 text-purple-600 rounded-lg group-hover:bg-purple-200 transition-colors">
									<HiOutlineCube size={20} />
								</div>
								<div>
									<h4 className="font-medium text-gray-900">Itens em Stock</h4>
									<p className="text-sm text-gray-500">
										Consultar inventário atual
									</p>
								</div>
							</Link>
						</div>
					</Card>
				</div>
			</div>
		</Container>
	);
}
