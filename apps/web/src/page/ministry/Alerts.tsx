import { useState } from "react";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Select from "../../components/common/form/Select";
import { FiAlertTriangle, FiPlus, FiAlertCircle, FiInfo, FiLoader, FiCheck } from "react-icons/fi";
import { useAlertManagement } from "../../hooks/ministry";
import type { AlertType, AlertSeverity, CreateAlertData } from "../../types/ministry/alert.types";
import toast from "react-hot-toast";
import { useAuthContext } from "../../contexts/AuthContext";

interface ApiError {
	response?: {
		data?: {
			message?: string;
		};
	};
}

const alertTypes = [
	{ value: "DELAY", label: "Atraso Logístico" },
	{ value: "INCIDENT", label: "Incidente / Avaria" },
	{ value: "NO_STOCK", label: "Falta de Stock" },
	{ value: "OTHER", label: "Outro" },
];

const severityTypes = [
	{ value: "HIGH", label: "Alta" },
	{ value: "MEDIUM", label: "Média" },
	{ value: "LOW", label: "Baixa" },
];


export default function AlertsMinistry() {
	const { user } = useAuthContext();
	const [page, setPage] = useState(1);
	const [typeFilter, setTypeFilter] = useState<AlertType | "">("");
	const [severityFilter, setSeverityFilter] = useState<AlertSeverity | "">("");
	const [resolvedFilter, setResolvedFilter] = useState<string>("");

	const { alerts, pagination, isLoading, createAlert, resolveAlert, isResolving } = useAlertManagement({
		page,
		limit: 10,
		type: typeFilter || undefined,
		severity: severityFilter || undefined,
		resolved: resolvedFilter === "" ? undefined : resolvedFilter === "true",
	});

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Form State
	const [newType, setNewType] = useState<AlertType>("OTHER");
	const [newSeverity, setNewSeverity] = useState<AlertSeverity>("MEDIUM");
	const [newMessage, setNewMessage] = useState("");
	const [newLocation, setNewLocation] = useState("");

	const handleCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		try {
			const alertData: CreateAlertData = {
				type: newType,
				severity: newSeverity,
				message: newMessage,
				location: newLocation,
			};

			await createAlert(alertData);

			setIsModalOpen(false);
			toast.success("Alerta registrado com sucesso!");
			
			// Reset form
			setNewMessage("");
			setNewLocation("");
			setNewType("OTHER");
			setNewSeverity("MEDIUM");
		} catch (error) {
			const errorMessage = (error as ApiError).response?.data?.message || "Erro ao registrar alerta";
			toast.error(errorMessage);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleResolve = async (alertId: string) => {
		if (!user?.id) {
			toast.error("Usuário não autenticado");
			return;
		}

		try {
			await resolveAlert({ id: alertId, data: { resolvedBy: user.id } });
			toast.success("Alerta resolvido com sucesso!");
		} catch (error) {
			const errorMessage = (error as ApiError).response?.data?.message || "Erro ao resolver alerta";
			toast.error(errorMessage);
		}
	};

	const getSeverityColor = (severity: AlertSeverity) => {
		switch (severity) {
			case "HIGH": return "border-l-4 border-red-500 bg-red-50";
			case "MEDIUM": return "border-l-4 border-yellow-500 bg-yellow-50";
			case "LOW": return "border-l-4 border-blue-500 bg-blue-50";
			default: return "border-l-4 border-gray-500 bg-gray-50";
		}
	};

	const getIcon = (type: AlertType) => {
		switch (type) {
			case "NO_STOCK": return <FiAlertCircle className="text-red-500" />;
			case "DELAY": return <FiInfo className="text-blue-500" />;
			case "INCIDENT": return <FiAlertTriangle className="text-orange-500" />;
			default: return <FiInfo className="text-gray-500" />;
		}
	};


	return (
		<Container>
			<HeaderPage
				title="Alertas e Eventualidades"
				subtitle="Monitoramento de incidentes e notificações importantes"
				icon={<FiAlertTriangle size={28} />}
			/>

			<div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
				<div className="flex gap-3 flex-wrap">
					<Select
						options={[
							{ value: "", label: "Todos os Tipos" },
							...alertTypes
						]}
						value={typeFilter}
						onChange={(e) => {
							setTypeFilter(e.target.value as AlertType | "");
							setPage(1);
						}}
					/>

					<Select
						options={[
							{ value: "", label: "Todas Severidades" },
							...severityTypes
						]}
						value={severityFilter}
						onChange={(e) => {
							setSeverityFilter(e.target.value as AlertSeverity | "");
							setPage(1);
						}}
					/>

					<Select
						options={[
							{ value: "", label: "Todos Status" },
							{ value: "false", label: "Pendentes" },
							{ value: "true", label: "Resolvidos" }
						]}
						value={resolvedFilter}
						onChange={(e) => {
							setResolvedFilter(e.target.value);
							setPage(1);
						}}
					/>
				</div>

				<Button
					onClick={() => setIsModalOpen(true)}
					className="bg-red-600 hover:bg-red-700 text-white"
					icon={<FiPlus size={20} />}
				>
					Registrar Eventualidade
				</Button>
			</div>

			{isLoading ? (
				<div className="flex justify-center items-center py-20">
					<FiLoader className="animate-spin text-4xl text-[#A49788]" />
				</div>
			) : alerts.length === 0 ? (
				<div className="text-center py-20 text-gray-500">
					<FiAlertTriangle className="mx-auto text-5xl mb-4 text-gray-300" />
					<p className="text-lg">Nenhum alerta encontrado</p>
				</div>
			) : (
				<>
					<div className="space-y-4">
						{alerts.map(alert => (
							<div key={alert.id} className={`p-4 rounded-lg shadow-sm border border-gray-100 flex items-start gap-4 ${getSeverityColor(alert.severity)}`}>
								<div className="mt-1">
									{getIcon(alert.type)}
								</div>
								<div className="flex-1">
									<div className="flex justify-between items-start">
										<h3 className="font-bold text-gray-900">{alert.message}</h3>
										<span className="text-xs text-gray-500">{new Date(alert.createdAt).toLocaleDateString()}</span>
									</div>
									<p className="text-sm text-gray-700 mt-1">Local: <strong>{alert.location}</strong></p>
									<div className="mt-2 flex items-center gap-4">
										<div className="text-xs font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
											<span className={`w-2 h-2 rounded-full ${alert.source === 'SYSTEM' ? 'bg-blue-400' : 'bg-orange-400'}`}></span>
											{alert.source === 'SYSTEM' ? 'Automático' : 'Manual'}
										</div>
										{!alert.resolved && (
											<Button
												size="sm"
												variant="outline"
												className="text-green-600 border-green-600 hover:bg-green-50"
												icon={isResolving ? <FiLoader className="animate-spin" /> : <FiCheck />}
												onClick={() => handleResolve(alert.id)}
												disabled={isResolving}
											>
												Marcar como Resolvido
											</Button>
										)}
										{alert.resolved && (
											<span className="text-xs font-semibold text-green-600 uppercase tracking-widest flex items-center gap-1">
												<FiCheck className="text-green-500" />
												Resolvido
											</span>
										)}
									</div>
								</div>
							</div>
						))}
					</div>

					{/* Pagination */}
					{pagination && pagination.totalPages > 1 && (
						<div className="flex justify-center items-center gap-2 mt-6">
							<Button
								variant="outline"
								onClick={() => setPage(p => Math.max(1, p - 1))}
								disabled={page === 1}
							>
								Anterior
							</Button>

							<span className="text-sm text-gray-600">
								Página {page} de {pagination.totalPages}
							</span>

							<Button
								variant="outline"
								onClick={() => setPage(p => p + 1)}
								disabled={page >= pagination.totalPages}
							>
								Próxima
							</Button>
						</div>
					)}
				</>
			)}


			{/* Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
							<FiAlertTriangle className="text-orange-500" />
							Registrar Eventualidade
						</h2>

						<form onSubmit={handleCreate} className="space-y-4">
							<Select
								label="Tipo de Evento"
								options={alertTypes}
								value={newType}
								onChange={(e) => setNewType(e.target.value as AlertType)}
								fullWidth
								required
							/>

							<Select
								label="Severidade"
								options={severityTypes}
								value={newSeverity}
								onChange={(e) => setNewSeverity(e.target.value as AlertSeverity)}
								fullWidth
								required
							/>

							<Input
								label="Localização"
								placeholder="Ex: Estrada EN-230, Km 40"
								value={newLocation}
								onChange={(e) => setNewLocation(e.target.value)}
								required
								fullWidth
							/>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">Descrição Detalhada</label>
								<textarea
									className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#A49788] focus:border-transparent outline-none transition-all"
									rows={4}
									placeholder="Descreva o ocorrido..."
									value={newMessage}
									onChange={(e) => setNewMessage(e.target.value)}
									required
								/>
							</div>

							<div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
								<Button
									type="button"
									variant="outline"
									onClick={() => setIsModalOpen(false)}
									disabled={isSubmitting}
								>
									Cancelar
								</Button>
								<Button 
									type="submit" 
									className="bg-red-600 hover:bg-red-700"
									disabled={isSubmitting}
									icon={isSubmitting ? <FiLoader className="animate-spin" /> : <FiPlus />}
								>
									{isSubmitting ? "Registrando..." : "Registrar Alerta"}
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</Container>
	);
}
