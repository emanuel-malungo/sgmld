import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Container from "../../components/layout/school/Container";
import {
	HiOutlineBookOpen,
	HiOutlineClipboardDocumentCheck,
	HiOutlineTruck,
	HiOutlineCube,
	HiOutlineBell,
} from "react-icons/hi2";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSchoolDashboard } from "../../hooks/school/useSchoolDashboard";

const formatTimeAgo = (dateStr: string) => {
	const date = new Date(dateStr);
	const now = new Date();
	const diffInMs = now.getTime() - date.getTime();
	const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
	const diffInDays = Math.floor(diffInHours / 24);

	if (diffInHours < 1) return 'Agora mesmo';
	if (diffInHours < 24) return `${diffInHours}h atrás`;
	if (diffInDays === 1) return 'Ontem';
	return `${diffInDays} dias atrás`;
};

export default function DashboardSchool() {
	const { data: dashboardData, isLoading } = useSchoolDashboard();

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Visão Geral"
					subtitle="Resumo da situação logística da escola"
					breadcrumbs={[{ label: "Escola" }, { label: "Dashboard" }]}
				/>
				<div className="flex items-center justify-center h-96">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			</Container>
		);
	}

	const stats = [
		{
			title: "Stock Atual",
			value: dashboardData?.stats.totalStock.toLocaleString() || '0',
			subtitle: "Livros no inventário",
			icon: <HiOutlineBookOpen size={24} />,
			color: "bg-blue-50 text-[#6097B4]",
		},
		{
			title: "Pedidos Pendentes",
			value: dashboardData?.stats.pendingRequests || 0,
			subtitle: "Aguardando aprovação",
			icon: <HiOutlineClipboardDocumentCheck size={24} />,
			color: "bg-yellow-50 text-yellow-600",
		},
		{
			title: "Entregas em Trânsito",
			value: dashboardData?.stats.inTransit || 0,
			subtitle: "Chegada prevista: 2d",
			icon: <HiOutlineTruck size={24} />,
			color: "bg-purple-50 text-purple-600",
		},
		{
			title: "Lotes a Confirmar",
			value: dashboardData?.stats.lotsToConfirm || 0,
			subtitle: "Aguardando conferência",
			icon: <HiOutlineCube size={24} />,
			color: "bg-orange-50 text-orange-600",
		},
	];

	return (
		<Container>
			<HeaderPage
				title="Visão Geral"
				subtitle="Resumo da situação logística da escola"
				breadcrumbs={[{ label: "Escola" }, { label: "Dashboard" }]}
			/>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{stats.map((stat, index) => (
					<Card key={index} className="border-l-4 border-[#6097B4]">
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
				{/* Recent Activity */}
				<div className="lg:col-span-1">
					<Card
						title="Atividade Recente"
						icon={<HiOutlineBell size={20} />}
					>
						<div className="space-y-4">
							{dashboardData?.activities.length === 0 ? (
								<p className="text-sm text-center text-gray-500 py-4">
									Nenhuma atividade recente.
								</p>
							) : (
								dashboardData?.activities.map((activity: any) => (
									<div
										key={activity.id}
										className={`p-4 rounded-lg border ${activity.type === "success"
											? "bg-green-50 border-green-100"
											: activity.type === "warning"
												? "bg-yellow-50 border-yellow-100"
												: activity.type === "error"
													? "bg-red-50 border-red-100"
													: "bg-blue-50 border-blue-100"
											}`}
									>
										<p
											className={`text-sm font-medium ${activity.type === "success"
												? "text-green-800"
												: activity.type === "warning"
													? "text-yellow-800"
													: activity.type === "error"
														? "text-red-800"
														: "text-blue-800"
												}`}
										>
											{activity.title}
										</p>
										<p className="text-xs text-gray-600 mt-1">{activity.description}</p>
										<p className="text-xs text-gray-500 mt-2">
											{formatTimeAgo(activity.date)}
										</p>
									</div>
								))
							)}
						</div>
					</Card>
				</div>

				{/* Charts */}
				<div className="lg:col-span-2">
					<Card title="Movimentação de Stock Mensal">
						<div className="h-80 w-full">
							{dashboardData?.chart && dashboardData.chart.some((d: any) => d.recebidos > 0 || d.distribuidos > 0) ? (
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
										<XAxis dataKey="month" />
										<YAxis yAxisId="left" orientation="left" stroke="#6097B4" />
										<YAxis yAxisId="right" orientation="right" stroke="#D97706" />
										<Tooltip
											contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
										/>
										<Legend />
										<Bar yAxisId="left" dataKey="recebidos" name="Livros Recebidos" fill="#6097B4" radius={[4, 4, 0, 0]} />
										<Bar yAxisId="right" dataKey="distribuidos" name="Livros Distribuídos" fill="#D97706" radius={[4, 4, 0, 0]} />
									</BarChart>
								</ResponsiveContainer>
							) : (
								<div className="h-full flex flex-col items-center justify-center text-gray-400">
									<HiOutlineBookOpen size={48} className="mb-2 opacity-20" />
									<p>Nenhum dado de movimentação disponível</p>
								</div>
							)}
						</div>
					</Card>
				</div>
			</div>
		</Container>
	);
}
