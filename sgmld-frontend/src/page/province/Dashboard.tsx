
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineBuildingOffice,
	HiOutlineClipboardDocumentCheck,
	HiOutlineTruck,
	HiOutlineArchiveBox,
	HiOutlineExclamationTriangle,
} from "react-icons/hi2";
import { useProvinceDashboard } from "../../hooks/province/useProvinceDashboard";
import { useProvinceAlerts } from "../../hooks/province/useProvinceAlerts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from "react-router-dom";

export default function Dashboard() {
	const { data: dashboardData, isLoading: isLoadingStats } = useProvinceDashboard();
	const { data: alerts, isLoading: isLoadingAlerts } = useProvinceAlerts();

	const stats = [
		{
			title: "Total de Municípios",
			value: dashboardData?.stats.totalMunicipalities || 0,
			icon: <HiOutlineBuildingOffice size={24} />,
			color: "bg-blue-50 text-[#163F5E]",
		},
		{
			title: "Pedidos Pendentes",
			value: dashboardData?.stats.pendingRequests || 0,
			icon: <HiOutlineClipboardDocumentCheck size={24} />,
			color: "bg-yellow-50 text-yellow-600",
		},
		{
			title: "Lotes em Trânsito",
			value: dashboardData?.stats.inTransitLots || 0,
			icon: <HiOutlineTruck size={24} />,
			color: "bg-purple-50 text-purple-600",
		},
		{
			title: "Stock Provincial",
			value: dashboardData?.stats.totalStock?.toLocaleString() || 0,
			subtitle: "Itens disponíveis",
			icon: <HiOutlineArchiveBox size={24} />,
			color: "bg-green-50 text-green-600",
		},
	];

	if (isLoadingStats || isLoadingAlerts) {
		return (
			<Container>
				<div className="flex items-center justify-center h-full min-h-[400px]">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Dashboard Provincial"
				subtitle="Visão geral da situação educacional e logística da província"
				breadcrumbs={[{ label: "Província" }, { label: "Dashboard" }]}
			/>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{stats.map((stat, index) => (
					<Card key={index} className="border-l-4 border-[#163F5E]">
						<div className="flex items-center gap-4">
							<div className={`p-3 rounded-full ${stat.color}`}>{stat.icon}</div>
							<div>
								<p className="text-sm font-medium text-gray-500">{stat.title}</p>
								<h3 className="text-2xl font-bold text-gray-900">
									{stat.value}
								</h3>
								{stat.subtitle && (
									<p className="text-xs text-gray-400">{stat.subtitle}</p>
								)}
							</div>
						</div>
					</Card>
				))}
			</div>

			{/* Main Content Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Recent Alerts */}
				<div className="lg:col-span-1">
					<Card
						title="Alertas & Problemas Críticos"
						icon={<HiOutlineExclamationTriangle size={20} />}
					>
						<div className="space-y-4">
							{alerts?.slice(0, 5).map((alert) => (
								<div
									key={alert.id}
									className={`p-4 rounded-lg border ${alert.type === "critical"
										? "bg-red-50 border-red-100"
										: "bg-yellow-50 border-yellow-100"
										}`}
								>
									<p
										className={`text-sm font-medium ${alert.type === "critical"
											? "text-red-800"
											: "text-yellow-800"
											}`}
									>
										{alert.title}
									</p>
									<p className="text-xs text-gray-600 mt-1">{alert.description}</p>
									<div className="flex justify-between items-center mt-2">
										<p className="text-xs text-gray-500">{new Date(alert.date).toLocaleDateString()}</p>
										<Link to={alert.link} className="text-xs font-semibold hover:underline">
											{alert.action}
										</Link>
									</div>
								</div>
							))}
							{(!alerts || alerts.length === 0) && (
								<p className="text-sm text-center text-gray-500 py-4">
									Nenhum alerta pendente.
								</p>
							)}
							<Link to="/province/alerts">
								<button className="w-full py-2 text-sm text-[#163F5E] hover:text-[#0f2e46] font-medium text-center border border-gray-200 rounded-lg h-min hover:bg-gray-50 transition-colors mt-2">
									Ver todos os alertas
								</button>
							</Link>
						</div>
					</Card>
				</div>

				{/* Charts */}
				<div className="lg:col-span-2">
					<Card title="Desempenho Logístico Provincial">
						<div className="h-80 w-full">
							{dashboardData?.chart && dashboardData.chart.length > 0 ? (
								<ResponsiveContainer width="100%" height="100%">
									<BarChart
										data={dashboardData.chart}
										margin={{
											top: 20,
											right: 30,
											left: 20,
											bottom: 5,
										}}
									>
										<CartesianGrid strokeDasharray="3 3" vertical={false} />
										<XAxis dataKey="name" />
										<YAxis yAxisId="left" orientation="left" stroke="#163F5E" />
										<YAxis yAxisId="right" orientation="right" stroke="#D97706" />
										<Tooltip
											contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
										/>
										<Legend />
										<Bar yAxisId="left" dataKey="stock" name="Stock Total" fill="#163F5E" radius={[4, 4, 0, 0]} />
										<Bar yAxisId="right" dataKey="requests" name="Pedidos" fill="#D97706" radius={[4, 4, 0, 0]} />
									</BarChart>
								</ResponsiveContainer>
							) : (
								<div className="h-full flex flex-col items-center justify-center text-gray-400">
									<HiOutlineArchiveBox size={48} className="mb-2 opacity-20" />
									<p>Nenhum dado disponível para o gráfico</p>
								</div>
							)}
						</div>
					</Card>
				</div>
			</div>
		</Container>
	);
}
