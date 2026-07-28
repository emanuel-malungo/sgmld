import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Container from "../../components/layout/municipality/Container";
import Badge from "../../components/common/Badge";
import {
	HiOutlineBell,
	HiOutlineCheckCircle,
	HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { useMunicipalityAlerts } from "../../hooks/municipality/useMunicipalityAlerts";
import { toastSuccess, toastError } from "../../utils/toast.utils";

export default function Alerts() {
	const { alerts, isLoading, resolveAlert } = useMunicipalityAlerts();

	const handleResolve = (id: string) => {
		resolveAlert.mutate(id, {
			onSuccess: () => toastSuccess("Alerta resolvido com sucesso!"),
			onError: () => toastError("Erro ao resolver alerta."),
		});
	};

	const getAlertTitle = (type: string) => {
		switch (type) {
			case 'DELAY': return 'Atraso Detectado';
			case 'NO_STOCK': return 'Alerta de Stock';
			case 'INCIDENT': return 'Incidente Reportado';
			case 'OTHER': return 'Notificação de Sistema';
			default: return 'Alerta';
		}
	};

	if (isLoading) {
		return (
			<Container>
				<div className="p-8 text-center text-gray-500">Carregando alertas...</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Alertas e Notificações"
				subtitle="Monitorize problemas críticos e avisos importantes"
				breadcrumbs={[{ label: "Município" }, { label: "Alertas" }]}
				icon={<HiOutlineBell size={24} />}
			/>

			<div className="space-y-4">
				{(!alerts || alerts.length === 0) ? (
					<div className="bg-white rounded-lg border border-gray-100 p-12 text-center text-gray-500 shadow-sm">
						Nenhum alerta ativo encontrado.
					</div>
				) : (
					alerts.map((alert) => (
						<div
							key={alert.id}
							className={`bg-white rounded-lg border p-5 transition-shadow hover:shadow-sm ${alert.resolved ? 'border-gray-100 opacity-75' : 'border-l-4 border-l-[#689B93]'
								}`}
						>
							<div className="flex items-start justify-between gap-4">
								<div className="flex items-start gap-4">
									<div className={`p-2 rounded-lg ${alert.severity === 'HIGH' ? 'bg-red-50 text-red-600' :
										alert.severity === 'MEDIUM' ? 'bg-orange-50 text-orange-600' :
											'bg-blue-50 text-blue-600'
										}`}>
										<HiOutlineExclamationCircle size={24} />
									</div>
									<div>
										<div className="flex items-center gap-2 mb-1">
											<Badge
												variant={
													alert.severity === 'HIGH' ? 'danger' :
														alert.severity === 'MEDIUM' ? 'warning' : 'neutral'
												}
											>
												{alert.severity}
											</Badge>
											<span className="text-sm font-bold text-gray-800">
												{getAlertTitle(alert.type)}
											</span>
											<span className="text-xs text-gray-400 font-medium ml-2">
												{new Date(alert.createdAt).toLocaleString('pt-BR')}
											</span>
										</div>
										<h3 className="text-sm text-gray-700 font-medium mb-1">{alert.message}</h3>
										{alert.location && (
											<p className="text-xs text-gray-500 font-medium italic">Local: {alert.location}</p>
										)}
									</div>
								</div>

								{!alert.resolved && (
									<Button
										variant="outline"
										size="sm"
										icon={<HiOutlineCheckCircle />}
										onClick={() => handleResolve(alert.id)}
										disabled={resolveAlert.isPending}
									>
										{resolveAlert.isPending ? "Processando..." : "Marcar como Resolvido"}
									</Button>
								)}
							</div>
						</div>
					))
				)}
			</div>
		</Container>
	);
}
