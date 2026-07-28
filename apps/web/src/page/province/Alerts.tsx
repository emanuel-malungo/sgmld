
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineBell,
	HiOutlineExclamationTriangle,
	HiOutlineClock,
	HiOutlineArchiveBoxXMark,
	HiOutlineArrowRight,
	HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { useProvinceAlerts } from "../../hooks/province/useProvinceAlerts";
import { Link } from "react-router-dom";

export default function Alerts() {
	const { data: alerts, isLoading, isError } = useProvinceAlerts();

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Alertas Provinciais"
					subtitle="Monitoramento de problemas críticos e avisos importantes"
					breadcrumbs={[{ label: "Província" }, { label: "Alertas" }]}
					icon={<HiOutlineBell size={24} />}
				/>
				<div className="flex justify-center items-center h-64">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			</Container>
		);
	}

	if (isError) {
		return (
			<Container>
				<HeaderPage
					title="Alertas Provinciais"
					subtitle="Monitoramento de problemas críticos e avisos importantes"
					breadcrumbs={[{ label: "Província" }, { label: "Alertas" }]}
					icon={<HiOutlineBell size={24} />}
				/>
				<div className="flex flex-col items-center justify-center h-64 text-red-600">
					<HiOutlineExclamationCircle size={48} className="mb-2" />
					<p>Erro ao carregar os alertas. Tente novamente.</p>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Alertas Provinciais"
				subtitle="Monitoramento de problemas críticos e avisos importantes"
				breadcrumbs={[{ label: "Província" }, { label: "Alertas" }]}
				icon={<HiOutlineBell size={24} />}
			/>

			<div className="space-y-4">
				{(!alerts || alerts.length === 0) ? (
					<div className="text-center py-12 text-gray-500 bg-white rounded-lg shadow-sm">
						<p>Nenhum alerta ativo encontrado.</p>
					</div>
				) : (
					alerts.map((alert) => (
						<Card key={alert.id} className={`border-l-4 ${alert.type === 'critical' ? 'border-red-500' : 'border-yellow-500'
							}`}>
							<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
								<div className="flex items-start gap-4">
									<div
										className={`p-3 rounded-full shrink-0 ${alert.type === "critical"
											? "bg-red-100 text-red-600"
											: "bg-yellow-100 text-yellow-600"
											}`}
									>
										{alert.category === "Stock" ? (
											<HiOutlineArchiveBoxXMark size={24} />
										) : alert.category === "Atraso" ? (
											<HiOutlineClock size={24} />
										) : alert.category === "Notificação" ? (
											<HiOutlineBell size={24} />
										) : (
											<HiOutlineExclamationTriangle size={24} />
										)}
									</div>
									<div>
										<div className="flex items-center gap-2 mb-1">
											<span
												className={`text-xs font-bold uppercase tracking-wider ${alert.type === "critical"
													? "text-red-600"
													: "text-yellow-600"
													}`}
											>
												{alert.type === "critical" ? "Crítico" : "Aviso"}
											</span>
											<span className="text-gray-300">•</span>
											<span className="text-xs text-gray-500 font-medium">
												{alert.category}
											</span>
											<span className="text-gray-300">•</span>
											<span className="text-xs text-gray-400">{alert.date}</span>
										</div>
										<h3 className="text-lg font-bold text-gray-900 mb-1">
											{alert.title}
										</h3>
										<p className="text-sm text-gray-600 max-w-3xl">
											{alert.description}
										</p>
									</div>
								</div>
								<Link to={alert.link}>
									<Button
										variant="outline"
										className={`shrink-0 ${alert.type === 'critical'
											? 'text-red-700 border-red-200 hover:bg-red-50'
											: 'text-yellow-700 border-yellow-200 hover:bg-yellow-50'
											}`}
										icon={<HiOutlineArrowRight size={16} />}
										iconPosition="right"
									>
										{alert.action}
									</Button>
								</Link>
							</div>
						</Card>
					))
				)}
			</div>
		</Container>
	);
}
