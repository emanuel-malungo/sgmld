import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Container from "../../components/layout/municipality/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Modal from "../../components/common/Modal";
import { FiArrowLeft, FiMap, FiCheckCircle, FiTruck, FiMapPin, FiCalendar, FiLoader, FiAlertCircle } from "react-icons/fi";
import { useMovement, useMovementManagement } from "../../hooks/ministry/useMovement";
import { toastSuccess, toastError } from "../../utils/toast.utils";
import { useAuth } from "../../hooks/useAuth";

export default function TrackingDetailMunicipality() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();

	const { data: movementResponse, isLoading, isError } = useMovement(id || "");
	const movement = movementResponse?.data;

	const { confirmReceipt, isConfirming } = useMovementManagement();

	// Modal state
	const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

	// Verificar se o usuário é o destino (pode confirmar recebimento)
	const isDestination = user?.institution?.id === movement?.destinationId;

	const handleConfirmReceipt = async () => {
		if (!movement) return;

		try {
			await confirmReceipt({
				id: movement.id,
				data: {
					arrivalDate: new Date(),
					quantityReceived: movement.quantity
				}
			});
			toastSuccess("Recebimento confirmado com sucesso!");
			setIsConfirmModalOpen(false);
		} catch (error) {
			console.error("Failed to confirm receipt", error);
			const errorMessage = error.response?.data?.message || error.message || "Erro ao confirmar recebimento.";
			toastError(errorMessage);
		}
	};

	if (isLoading) {
		return (
			<Container>
				<div className="flex justify-center items-center h-64">
					<FiLoader className="animate-spin text-gray-400" size={40} />
				</div>
			</Container>
		);
	}

	if (isError || !movement) {
		return (
			<Container>
				<Button
					onClick={() => navigate("/municipality/tracking")}
					variant="outline"
					className="mb-4"
					icon={<FiArrowLeft />}
				>
					Voltar
				</Button>
				<div className="flex flex-col items-center justify-center h-64 text-gray-500">
					<FiAlertCircle size={48} className="mb-4 text-red-400" />
					<h2 className="text-xl font-bold mb-2">Movimentação não encontrada</h2>
					<p>O rastreamento solicitado não existe ou ocorreu um erro.</p>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<Button
				onClick={() => navigate("/municipality/tracking")}
				variant="outline"
				className="mb-4 text-gray-500 pl-0 border-none hover:text-gray-700"
				icon={<FiArrowLeft />}
			>
				Voltar ao Rastreamento
			</Button>

			<div className="flex justify-between items-start mb-6">
				<HeaderPage
					title={`Rastreamento: ${movement.code}`}
					subtitle="Detalhes do transporte"
					icon={<FiMap size={28} />}
				/>
				{movement.status === "DELIVERED" ? (
					<span className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold text-sm">
						<FiCheckCircle /> Entregue
					</span>
				) : (
					<span className="flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold text-sm">
						<FiTruck /> Em Trânsito
					</span>
				)}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Timeline */}
				<div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
					<h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
						<FiMap /> Percurso
					</h3>
					<div className="relative border-l-2 border-gray-200 pl-8 space-y-8">
						{/* Origem */}
						<div className="relative">
							<div className="absolute -left-[41px] bg-white border-2 border-gray-400 rounded-full p-1">
								<div className="w-4 h-4 bg-gray-400 rounded-full"></div>
							</div>
							<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Origem</p>
							<p className="font-bold text-gray-900">{movement.origin?.name}</p>
							<div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
								<FiCalendar size={14} />
								<span>{new Date(movement.departureDate).toLocaleString("pt-BR")}</span>
							</div>
						</div>

						{/* Destino */}
						<div className="relative">
							<div className={`absolute -left-[41px] bg-white border-2 rounded-full p-1 ${
								movement.status === "DELIVERED" ? "border-green-600" : "border-blue-600"
							}`}>
								<div className={`w-4 h-4 rounded-full ${
									movement.status === "DELIVERED" ? "bg-green-600" : "bg-blue-600"
								}`}></div>
							</div>
							<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Destino</p>
							<p className="font-bold text-gray-900">{movement.destination?.name}</p>
							{movement.arrivalDate ? (
								<div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
									<FiCheckCircle size={14} className="text-green-600" />
									<span>Chegou em {new Date(movement.arrivalDate).toLocaleString("pt-BR")}</span>
								</div>
							) : (
								<div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
									<FiMapPin size={14} />
									<span>Previsão: {new Date(movement.expectedArrivalDate).toLocaleString("pt-BR")}</span>
								</div>
							)}
						</div>
					</div>
				</div>

				{/* Detalhes */}
				<div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
					<h3 className="text-lg font-bold text-gray-900 mb-4">Detalhes</h3>
					<div className="space-y-4">
						<div>
							<p className="text-sm text-gray-500">Código do Lote</p>
							<p className="font-medium text-gray-900">{movement.lot?.code}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Disciplina</p>
							<p className="font-medium text-gray-900">{movement.lot?.discipline?.name}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Classe</p>
							<p className="font-medium text-gray-900">{movement.lot?.schoolClass?.name}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500">Quantidade</p>
							<p className="font-bold text-[#689B93] text-xl">
								{movement.quantity?.toLocaleString()} livros
							</p>
							{movement.quantityReceived && movement.quantityReceived !== movement.quantity && (
								<p className="text-xs text-orange-600 mt-1">
									⚠️ Recebido: {movement.quantityReceived.toLocaleString()} livros
								</p>
							)}
						</div>
						<div>
							<p className="text-sm text-gray-500">Motorista / Veículo</p>
							<p className="font-medium text-gray-900">{movement.driverName || "Não informado"}</p>
							<p className="text-sm text-gray-600">
								{movement.vehicleModel ? `${movement.vehicleModel} ` : ""}
								{movement.vehiclePlate ? `(${movement.vehiclePlate})` : ""}
							</p>
						</div>
					</div>

					{movement.status !== "DELIVERED" && movement.status !== "CANCELLED" && (
						<div className="mt-8 pt-6 border-t border-gray-100">
							{isDestination ? (
								<>
									<Button
										fullWidth
										onClick={() => setIsConfirmModalOpen(true)}
										className="bg-green-600 hover:bg-green-700"
										icon={<FiCheckCircle />}
									>
										Confirmar Recebimento
									</Button>
									<p className="text-xs text-gray-500 text-center mt-3">
										Clique para confirmar que recebeu esta movimentação.
									</p>
								</>
							) : (
								<div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
									<p className="text-sm text-gray-600">
										⚠️ Apenas a instituição de destino pode confirmar o recebimento.
									</p>
									<p className="text-xs text-gray-500 mt-1">
										Aguardando confirmação de: <strong>{movement?.destination?.name}</strong>
									</p>
								</div>
							)}
						</div>
					)}
				</div>
			</div>

			{/* Modal: Confirmar Recebimento */}
			<Modal
				isOpen={isConfirmModalOpen}
				onClose={() => setIsConfirmModalOpen(false)}
				title="Confirmar Recebimento"
				size="md"
			>
				<div className="space-y-4">
					<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
						<p className="text-sm text-blue-900 font-medium mb-2">
							📦 Movimentação: {movement?.code}
						</p>
						<p className="text-sm text-blue-700">
							Lote: {movement?.lot?.code}
						</p>
						<p className="text-sm text-blue-700">
							{movement?.lot?.discipline?.name} - {movement?.lot?.schoolClass?.name}
						</p>
						<p className="text-sm text-blue-700 mt-2">
							<strong>Quantidade:</strong> {movement?.quantity?.toLocaleString()} livros
						</p>
					</div>

					<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
						<p className="text-sm text-yellow-800">
							<strong>⚠️ Confirmar recebimento?</strong>
						</p>
						<p className="text-xs text-yellow-700 mt-2">
							• Data de chegada: <strong>Agora</strong>
						</p>
						<p className="text-xs text-yellow-700">
							• Quantidade recebida: <strong>{movement?.quantity?.toLocaleString()} livros</strong>
						</p>
					</div>

					<div className="flex justify-end gap-3 pt-4">
						<Button
							type="button"
							onClick={() => setIsConfirmModalOpen(false)}
							variant="outline"
							disabled={isConfirming}
						>
							Cancelar
						</Button>
						<Button
							onClick={handleConfirmReceipt}
							disabled={isConfirming}
							className="bg-green-600 hover:bg-green-700 text-white"
							icon={isConfirming ? <FiLoader className="animate-spin" /> : <FiCheckCircle />}
						>
							{isConfirming ? "Confirmando..." : "Confirmar"}
						</Button>
					</div>
				</div>
			</Modal>
		</Container>
	);
}
