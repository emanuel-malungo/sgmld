import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Modal from "../../components/common/Modal";
import {
	FiArrowLeft,
	FiInbox,
	FiCheck,
	FiX,
	FiCheckCircle,
	FiXCircle,
	FiClock,
	FiAlertTriangle,
	FiPlusCircle,
	FiInfo,
	FiTruck,
	FiCalendar,
	FiUser,
	FiSend,
	FiPackage
} from "react-icons/fi";
import { useRequest, useAcceptRequest, useDenyRequest } from "../../hooks/ministry/useRequest";
import { useManualStockAdjustment } from "../../hooks/ministry/useStock";
import { useMovementManagement } from "../../hooks/ministry/useMovement";
import { useAuth } from "../../hooks/useAuth";
import { toastSuccess, toastError, toastWarning } from "../../utils/toast.utils";

export default function RequestDetailMinistry() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();

	const { data: requestResponse, isLoading, refetch } = useRequest(id || "");
	const request = requestResponse?.data;

	const { mutateAsync: acceptRequest, isPending: isAccepting } = useAcceptRequest();
	const { mutateAsync: denyRequest, isPending: isDenying } = useDenyRequest();
	const { mutateAsync: adjustStock, isPending: isAdjusting } = useManualStockAdjustment();
	const { createMovement, isCreating: isSending } = useMovementManagement();

	const [isDenyModalOpen, setIsDenyModalOpen] = useState(false);
	const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
	const [isSendModalOpen, setIsSendModalOpen] = useState(false);

	const [denialReason, setDenialReason] = useState("");
	const [adjustmentQuantity, setAdjustmentQuantity] = useState(0);
	const [adjustmentReason, setAdjustmentReason] = useState("Entrada de material para suprir pedido pendente");

	// Shipment Form State
	const [lotForShipment, setLotForShipment] = useState<any>(null);
	const [shipmentData, setShipmentData] = useState({
		destinationId: "",
		quantity: 0,
		departureDate: "",
		expectedArrival: "",
		driverName: "",
		vehicleModel: "",
		vehiclePlate: "",
		justification: "Atendimento imediato após aprovação de pedido"
	});

	const handleAccept = async () => {
		if (!id || !request) return;
		try {
			const result = await acceptRequest(id);

			const response = result as any;
			if (response?.data?._message) {
				toastError("Stock ministerial insuficiente. O pedido foi mantido como PENDENTE.");
				refetch();
			} else {
				toastSuccess("Pedido aprovado e lote gerado com sucesso!");

				// Se o resultado contiver o lote, abrir modal de envio
				// O backend retorna { request, lot } dentro de data no padrão da API
				const newLot = response?.data?.lot;
				if (newLot) {
					setLotForShipment(newLot);
					setShipmentData(prev => ({
						...prev,
						destinationId: request.requesterId, // Pre-preencher com a província solicitante
						quantity: request.quantity
					}));
					setIsSendModalOpen(true);
				} else {
					setTimeout(() => {
						navigate("/ministry/requests");
					}, 1500);
				}
			}
		} catch (error: any) {
			const msg = error.response?.data?.message || "Erro ao aprovar pedido.";
			toastError(msg);
		}
	};

	const handleDeny = async () => {
		if (!id) return;
		if (!denialReason.trim()) {
			toastError("Por favor, informe o motivo da recusa.");
			return;
		}

		try {
			await denyRequest({ id, data: { denialReason } });
			toastSuccess("Pedido recusado com sucesso!");
			setIsDenyModalOpen(false);
			setTimeout(() => {
				navigate("/ministry/requests");
			}, 1500);
		} catch (error: any) {
			toastError(error.response?.data?.message || "Erro ao recusar pedido.");
		}
	};

	const handleAdjustStock = async () => {
		if (!request) return;
		if (adjustmentQuantity <= 0) {
			toastError("A quantidade deve ser superior a zero.");
			return;
		}

		if (!user?.institution?.id) {
			toastError("Erro: Instituição não identificada.");
			return;
		}

		try {
			await adjustStock({
				institutionId: user.institution.id,
				disciplineId: request.disciplineId,
				classId: request.classId,
				quantity: adjustmentQuantity,
				reason: adjustmentReason,
				responsible: `${user.name} (Ministério)`
			});

			toastSuccess("Stock atualizado com sucesso!");
			setIsAdjustModalOpen(false);
			refetch();
		} catch (error: any) {
			toastError(error.response?.data?.message || "Erro ao ajustar stock.");
		}
	};

	const handleSendLot = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!lotForShipment || !shipmentData.destinationId || !shipmentData.quantity || !shipmentData.departureDate || !shipmentData.expectedArrival) {
			toastWarning("Preencha todos os campos obrigatórios para o envio.");
			return;
		}

		if (new Date(shipmentData.expectedArrival) <= new Date(shipmentData.departureDate)) {
			toastWarning("A data prevista de chegada deve ser posterior à data de saída.");
			return;
		}

		try {
			await createMovement({
				lotId: lotForShipment.id,
				originId: lotForShipment.originId,
				destinationId: shipmentData.destinationId,
				quantity: shipmentData.quantity,
				departureDate: new Date(shipmentData.departureDate),
				expectedArrival: new Date(shipmentData.expectedArrival),
				driverName: shipmentData.driverName || undefined,
				vehicleModel: shipmentData.vehicleModel || undefined,
				vehiclePlate: shipmentData.vehiclePlate || undefined,
				justification: shipmentData.justification || undefined,
			});

			toastSuccess("Lote enviado para a província com sucesso!");
			setIsSendModalOpen(false);
			setTimeout(() => {
				navigate("/ministry/requests");
			}, 1500);
		} catch (error: any) {
			toastError(error.response?.data?.message || "Erro ao realizar o envio do lote.");
		}
	};

	const getStatusBadge = (status?: string) => {
		switch (status) {
			case "PENDING":
				return <span className="flex items-center gap-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-bold text-sm"><FiClock /> Pendente</span>;
			case "ESCALATED":
				return <span className="flex items-center gap-2 bg-orange-100 text-orange-800 px-4 py-2 rounded-full font-bold text-sm"><FiAlertTriangle /> Escalonado</span>;
			case "ACCEPTED":
				return <span className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold text-sm"><FiCheckCircle /> Aprovado</span>;
			case "DENIED":
				return <span className="flex items-center gap-2 bg-red-100 text-red-800 px-4 py-2 rounded-full font-bold text-sm"><FiXCircle /> Recusado</span>;
			default: return null;
		}
	};

	if (isLoading) {
		return (
			<Container>
				<HeaderPage title="Carregando pedido..." />
				<div className="flex justify-center items-center h-64">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-900"></div>
				</div>
			</Container>
		);
	}

	if (!request) {
		return (
			<Container>
				<HeaderPage title="Pedido não encontrado" />
				<div className="text-center py-12">
					<p className="text-gray-500 mb-4">O pedido solicitado não foi encontrado.</p>
					<Button onClick={() => navigate("/ministry/requests")}>Voltar aos Pedidos</Button>
				</div>
			</Container>
		);
	}

	const isStockInsufficient = (request.availableStock || 0) < request.quantity;

	return (
		<Container>
			<Button
				onClick={() => navigate("/ministry/requests")}
				variant="outline"
				className="mb-4 text-gray-500 pl-0 border-none hover:text-gray-700"
				icon={<FiArrowLeft />}
			>
				Voltar aos Pedidos
			</Button>

			<div className="flex justify-between items-start mb-6">
				<HeaderPage
					title={`Pedido #${request.id.slice(0, 8)}`}
					subtitle={`Solicitação de ${request.requester?.name}`}
					icon={<FiInbox size={28} />}
				/>
				{getStatusBadge(request.status)}
			</div>

			{isStockInsufficient && (request.status === "PENDING" || request.status === "ESCALATED") && (
				<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-4 shadow-sm animate-pulse">
					<div className="p-2 bg-amber-100 rounded-lg text-amber-700">
						<FiAlertTriangle size={24} />
					</div>
					<div className="flex-1">
						<h4 className="font-bold text-amber-900">Stock Insuficiente no Ministério</h4>
						<p className="text-amber-800 text-sm mt-1">
							O Ministério possui apenas <strong>{request.availableStock || 0}</strong> unidades deste livro em stock.
							São necessárias mais <strong>{request.quantity - (request.availableStock || 0)}</strong> unidades para atender este pedido.
						</p>
						<div className="mt-3 flex gap-3">
							<Button
								size="sm"
								className="bg-amber-600 hover:bg-amber-700 text-white border-none py-1.5"
								onClick={() => {
									setAdjustmentQuantity(request.quantity - (request.availableStock || 0));
									setIsAdjustModalOpen(true);
								}}
								icon={<FiPlusCircle />}
							>
								Registrar Entrada de Material
							</Button>
						</div>
					</div>
				</div>
			)}

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Details Card */}
				<div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
					<h3 className="text-lg font-bold text-gray-900 mb-6">Detalhes da Solicitação</h3>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
						<div>
							<p className="text-sm text-gray-500 mb-1">Origem Solicitante</p>
							<p className="font-medium text-lg text-gray-900">{request.requester?.name}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Data da Solicitação</p>
							<p className="font-medium text-lg text-gray-900">{new Date(request.createdAt).toLocaleDateString()}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Disciplina</p>
							<p className="font-medium text-lg text-gray-900">{request.discipline?.name}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Classe</p>
							<p className="font-medium text-lg text-gray-900">{request.schoolClass?.name}</p>
						</div>
						<div className="bg-gray-50 p-4 rounded-lg md:col-span-2 flex justify-between items-center border border-gray-100">
							<span className="text-gray-600 font-medium">Quantidade Solicitada</span>
							<span className="text-2xl font-bold text-gray-900">{request.quantity.toLocaleString()} un.</span>
						</div>

						{request.denialReason && (
							<div className="bg-red-50 p-4 rounded-lg md:col-span-2 border border-red-100">
								<h4 className="flex items-center gap-2 text-red-800 font-bold mb-2">
									<FiAlertTriangle /> Motivo da Recusa
								</h4>
								<p className="text-red-700">{request.denialReason}</p>
							</div>
						)}
					</div>

					{(request.status === "PENDING" || request.status === "ESCALATED") && (
						<div className="border-t border-gray-200 pt-6 flex gap-4">
							<Button
								className={`flex-1 ${isStockInsufficient ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'} text-white border-none`}
								onClick={handleAccept}
								disabled={isAccepting || isDenying || isStockInsufficient}
								icon={<FiCheck />}
							>
								{isAccepting ? 'A aprovar...' : 'Aprovar Pedido'}
							</Button>
							<Button
								className="flex-1 bg-red-600 hover:bg-red-700 text-white border-none shadow-sm"
								onClick={() => setIsDenyModalOpen(true)}
								disabled={isAccepting || isDenying}
								icon={<FiX />}
							>
								Recusar
							</Button>
						</div>
					)}
				</div>

				{/* History/Info Card */}
				<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
					<h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
						<FiInfo className="text-blue-600" /> Disponibilidade Central
					</h3>
					<div className="flex flex-col gap-4 text-sm mt-4">
						<div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
							<div className="flex justify-between items-center mb-1">
								<span className="text-gray-500">Stock Atual</span>
								<span className={`font-bold text-lg ${isStockInsufficient ? 'text-red-600' : 'text-green-600'}`}>
									{request.availableStock || 0} un.
								</span>
							</div>
							<div className="w-full bg-gray-200 rounded-full h-2 mt-2">
								<div
									className={`h-2 rounded-full ${isStockInsufficient ? 'bg-red-500' : 'bg-green-500'}`}
									style={{ width: `${Math.min(100, ((request.availableStock || 0) / request.quantity) * 100)}%` }}
								></div>
							</div>
						</div>

						<div className="flex justify-between py-2 border-b border-gray-100">
							<span className="text-gray-500">Criado em</span>
							<span className="font-medium">{new Date(request.createdAt).toLocaleString()}</span>
						</div>
						<div className="flex justify-between py-2 border-b border-gray-100">
							<span className="text-gray-500">Atualizado em</span>
							<span className="font-medium">{new Date(request.updatedAt).toLocaleString()}</span>
						</div>
						<div className="flex justify-between py-2 border-b border-gray-100">
							<span className="text-gray-500">ID Único</span>
							<span className="font-mono text-[10px] bg-gray-100 px-2 py-1 rounded truncate ml-4" title={request.id}>{request.id}</span>
						</div>
					</div>
				</div>
			</div>

			{/* Modal de Recusa */}
			<Modal
				isOpen={isDenyModalOpen}
				onClose={() => setIsDenyModalOpen(false)}
				title="Recusar Pedido"
				size="md"
			>
				<div className="space-y-4">
					<p className="text-gray-600 text-sm">
						Por favor, informe o motivo da recusa deste pedido. Esta informação será visível para a instituição solicitante.
					</p>
					<div>
						<label htmlFor="denialReason" className="block text-sm font-medium text-gray-700 mb-2">
							Motivo da Recusa <span className="text-red-500">*</span>
						</label>
						<textarea
							id="denialReason"
							rows={4}
							value={denialReason}
							onChange={(e) => setDenialReason(e.target.value)}
							placeholder="Descreva o motivo da recusa do pedido..."
							className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none transition-all bg-gray-50"
						/>
					</div>

					<div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
						<Button
							variant="outline"
							onClick={() => setIsDenyModalOpen(false)}
							className="px-6 rounded-xl"
							disabled={isDenying}
						>
							Cancelar
						</Button>
						<Button
							onClick={handleDeny}
							className="bg-red-600 hover:bg-red-700 text-white px-8 rounded-xl border-none shadow-md"
							disabled={!denialReason.trim() || isDenying}
						>
							{isDenying ? 'A recusar...' : 'Confirmar Recusa'}
						</Button>
					</div>
				</div>
			</Modal>

			{/* Modal de Ajuste de Stock (Aquisição) */}
			<Modal
				isOpen={isAdjustModalOpen}
				onClose={() => setIsAdjustModalOpen(false)}
				title="Registrar Entrada de Material"
				size="md"
			>
				<div className="space-y-4">
					<div className="bg-blue-50 p-4 rounded-xl text-blue-800 text-sm border border-blue-100">
						<p className="flex items-center gap-2">
							<FiInfo /> Você está registrando uma entrada de stock no Ministério para:
						</p>
						<p className="font-bold mt-1 ml-6">{request.discipline?.name} - {request.schoolClass?.name}</p>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Quantidade a Adicionar
						</label>
						<input
							type="number"
							min="1"
							className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50 font-bold text-lg"
							value={adjustmentQuantity}
							onChange={(e) => setAdjustmentQuantity(parseInt(e.target.value) || 0)}
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Justificação / Origem
						</label>
						<textarea
							rows={3}
							className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all bg-gray-50"
							value={adjustmentReason}
							onChange={(e) => setAdjustmentReason(e.target.value)}
							placeholder="Ex: Aquisição via Gráfica Nacional - Guia nº 123"
						/>
					</div>

					<div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
						<Button
							variant="outline"
							onClick={() => setIsAdjustModalOpen(false)}
							className="px-6 rounded-xl"
							disabled={isAdjusting}
						>
							Cancelar
						</Button>
						<Button
							onClick={handleAdjustStock}
							className="bg-blue-600 hover:bg-blue-700 text-white px-8 rounded-xl border-none shadow-md"
							disabled={adjustmentQuantity <= 0 || isAdjusting}
						>
							{isAdjusting ? 'A processar...' : 'Confirmar Entrada'}
						</Button>
					</div>
				</div>
			</Modal>
			{/* Modal de Envio Imediato (Shipment) */}
			<Modal
				isOpen={isSendModalOpen}
				onClose={() => setIsSendModalOpen(false)}
				title="Confirmar Envio para Província"
				size="lg"
			>
				<form onSubmit={handleSendLot} className="space-y-4">
					<div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
						<div className="flex items-center gap-2 text-emerald-800 font-bold mb-1">
							<FiPackage className="text-emerald-600" /> Lote Gerado: {lotForShipment?.code}
						</div>
						<p className="text-sm text-emerald-700">
							{request?.discipline?.name} - {request?.schoolClass?.name} | <strong>{request?.quantity.toLocaleString()} un.</strong>
						</p>
						<p className="text-xs text-emerald-600 mt-2 italic">
							O pedido foi aprovado. Preencha os dados logísticos abaixo para iniciar o transporte imediato.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-1">
							<label className="text-xs font-semibold text-gray-500 uppercase">Destino</label>
							<div className="px-4 py-3 bg-gray-100 rounded-xl border border-gray-200 text-gray-700 font-medium">
								{request?.requester?.name}
							</div>
						</div>
						<div className="space-y-1">
							<label className="text-xs font-semibold text-gray-500 uppercase">Quantidade</label>
							<div className="px-4 py-3 bg-gray-100 rounded-xl border border-gray-200 text-gray-700 font-medium">
								{request?.quantity.toLocaleString()} un.
							</div>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-1">
							<label className="text-xs font-semibold text-gray-500 uppercase">Data de Saída</label>
							<div className="relative">
								<FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
								<input
									type="datetime-local"
									className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
									value={shipmentData.departureDate}
									onChange={(e) => setShipmentData({ ...shipmentData, departureDate: e.target.value })}
									required
								/>
							</div>
						</div>
						<div className="space-y-1">
							<label className="text-xs font-semibold text-gray-500 uppercase">Previsão de Chegada</label>
							<div className="relative">
								<FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
								<input
									type="datetime-local"
									className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
									value={shipmentData.expectedArrival}
									onChange={(e) => setShipmentData({ ...shipmentData, expectedArrival: e.target.value })}
									required
								/>
							</div>
						</div>
					</div>

					<div className="space-y-4 pt-2">
						<p className="text-sm font-bold text-gray-700 flex items-center gap-2">
							<FiTruck /> Informações de Transporte <span className="text-[10px] text-gray-400 uppercase tracking-widest">(Opcional)</span>
						</p>

						<div className="relative">
							<FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
							<input
								placeholder="Nome do Motorista"
								className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
								value={shipmentData.driverName}
								onChange={(e) => setShipmentData({ ...shipmentData, driverName: e.target.value })}
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="relative">
								<FiTruck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
								<input
									placeholder="Modelo do Veículo"
									className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
									value={shipmentData.vehicleModel}
									onChange={(e) => setShipmentData({ ...shipmentData, vehicleModel: e.target.value })}
								/>
							</div>
							<div className="relative">
								<FiTruck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
								<input
									placeholder="Placa do Veículo"
									className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
									value={shipmentData.vehiclePlate}
									onChange={(e) => setShipmentData({ ...shipmentData, vehiclePlate: e.target.value })}
								/>
							</div>
						</div>
					</div>

					<div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
						<Button
							type="button"
							variant="outline"
							onClick={() => navigate("/ministry/requests")}
							className="px-6 rounded-xl"
							disabled={isSending}
						>
							Pular Envio
						</Button>
						<Button
							type="submit"
							icon={<FiSend />}
							className="bg-[#163F5E] hover:bg-[#0f2e46] text-white px-8 rounded-xl border-none shadow-lg active:scale-95 transition-all"
							disabled={isSending}
						>
							{isSending ? "A processar..." : "Confirmar Envio Logístico"}
						</Button>
					</div>
				</form>
			</Modal>
		</Container>
	);
}
