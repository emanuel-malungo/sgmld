import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import StatsCard from "../../components/layout/ministry/dashboard/StatsCard";
import AlertsSection, { type Alert } from "../../components/layout/ministry/dashboard/AlertsSection";
import DeliveryStatusChart from "../../components/layout/ministry/dashboard/DeliveryStatusChart";
import DeliveryTrendChart from "../../components/layout/ministry/dashboard/DeliveryTrendChart";
import { FiHome, FiBook, FiUsers, FiPackage, FiTruck } from "react-icons/fi";
import { useMinistryDashboard } from "../../hooks/ministry/useMinistryDashboard";
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function DashboardMinistry() {
	const { data: dashboardData, isLoading } = useMinistryDashboard();

	if (isLoading) {
		return (
			<Container>
				<div className="flex items-center justify-center h-full min-h-[400px]">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1e3a5f]"></div>
				</div>
			</Container>
		);
	}

	const stats = [
		{
			title: "Livros em Stock Nacional",
			value: dashboardData?.stats.totalStock.toLocaleString('pt-AO') || "0",
			icon: <FiBook size={24} />,
			subtitle: "Total registado",
			trend: { value: "+0%", isPositive: true }, // Placeholder trend
		},
		{
			title: "Escolas Registadas",
			value: dashboardData?.stats.totalSchools.toLocaleString('pt-AO') || "0",
			icon: <FiUsers size={24} />,
			subtitle: "Em todo o país",
			trend: { value: "+0%", isPositive: true },
		},
		{
			title: "Pedidos Activos",
			value: dashboardData?.stats.activeRequests.toLocaleString('pt-AO') || "0",
			icon: <FiPackage size={24} />,
			subtitle: "Pendentes + Em trânsito",
			trend: { value: "0%", isPositive: true },
		},
		{
			title: "Lotes em Trânsito",
			value: dashboardData?.stats.activeMovements.toLocaleString('pt-AO') || "0",
			icon: <FiTruck size={24} />,
			subtitle: "Em distribuição",
			trend: { value: "0%", isPositive: true },
		},
	];

	// Map backend alerts to frontend structure
	const alerts: Alert[] = (dashboardData?.alerts || []).map((alert: any) => ({
		id: alert.id,
		type: alert.type as any, // assuming types match or mapped loosely
		title: alert.title,
		location: alert.location,
		description: alert.description,
		severity: alert.severity as any,
		time: formatDistanceToNow(new Date(alert.time), { addSuffix: true, locale: ptBR })
	}));

	const handleViewAlertDetails = (alertId: string) => {
		console.log("Ver detalhes do alerta:", alertId);
		// Implementar navegação ou modal com detalhes
	};

	// Map Chart Data
	// Backend returns: status keys like IN_TRANSIT, DELIVERED. Map to friendly names.
	const statusMap: Record<string, string> = {
		'DELIVERED': 'Entregues',
		'IN_TRANSIT': 'Em Trânsito',
		'DELAYED': 'Atrasados',
		'CANCELLED': 'Cancelados'
	};
	const colorMap: Record<string, string> = {
		'DELIVERED': '#10b981',
		'IN_TRANSIT': '#3b82f6',
		'DELAYED': '#ef4444',
		'CANCELLED': '#6b7280'
	};

	const deliveryStatusData = (dashboardData?.charts.deliveryStatus || []).map((item: any) => ({
		name: statusMap[item.status] || item.status,
		value: item.count,
		color: colorMap[item.status] || '#9ca3af'
	}));

	const deliveryTrendData = dashboardData?.charts.deliveryTrend || [];

	return (
		<Container>
			<HeaderPage
				title="Dashboard Nacional"
				subtitle="Ministério da Educação – SGMLD"
				icon={<FiHome size={28} />}
			/>

			{/* BLOCO 1 - VISÃO GERAL DO SISTEMA */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{stats.map((stat, index) => (
					<StatsCard
						key={index}
						title={stat.title}
						value={stat.value}
						icon={stat.icon}
						subtitle={stat.subtitle}
						trend={stat.trend}
					/>
				))}
			</div>

			{/* GRÁFICOS */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
				<DeliveryStatusChart data={deliveryStatusData} />
				<DeliveryTrendChart data={deliveryTrendData} />
			</div>


			{/* BLOCO 3 - ALERTAS CRÍTICOS */}
			<AlertsSection
				alerts={alerts}
				onViewDetails={handleViewAlertDetails}
			/>
		</Container>
	);
}