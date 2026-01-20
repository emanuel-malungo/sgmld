import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Modal from "../../components/common/Modal";
import { FiArrowLeft, FiMap, FiCheckCircle, FiTruck, FiMapPin, FiCalendar, FiLoader, FiAlertCircle } from "react-icons/fi";
import { useMovement, useMovementManagement } from "../../hooks/ministry/useMovement";
import { toastSuccess, toastError } from "../../utils/toast.utils";
import { useAuth } from "../../hooks/useAuth";

export default function TrackingDetailMinistry() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();

	const { data: movementResponse, isLoading, isError } = useMovement(id || "");
	const movement = movementResponse?.data; // Check structure in useMovement hook. It usually returns response body.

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
					onClick={() => navigate("/ministry/tracking")}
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
				onClick={() => navigate("/ministry/tracking")}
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
				{/* Simulated Map */}
				<div className="lg:col-span-2 bg-gray-100 rounded-xl shadow-sm border border-gray-200 overflow-hidden h-96 relative flex items-center justify-center">
					<div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url('https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Angola_location_map.svg/800px-Angola_location_map.svg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }} />

					{/* Visual Route */}
					<div className="relative z-10 w-3/4 flex justify-between items-center">
						<div className="flex flex-col items-center text-center">
							<FiMapPin size={32} className="text-[#A49788]" />
							<span className="font-bold text-gray-900 mt-2 max-w-[120px]">{movement.origin?.name || "Origem"}</span>
							<span className="text-xs text-gray-500">Origem</span>
						</div>

						<div className="flex-1 h-1 bg-gray-300 mx-4 relative">
							<div className={`absolute top-0 left-0 h-full bg-[#A49788] transition-all duration-1000 ${movement.status === 'DELIVERED' ? 'w-full' : 'w-1/2'}`} />
							{movement.status !== 'DELIVERED' && (
								<div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 bg-white p-2 rounded-full shadow-lg text-[#A49788]">
									<FiTruck size={20} />
								</div>
							)}
						</div>

						<div className="flex flex-col items-center text-center">
							<FiMapPin size={32} className={movement.status === 'DELIVERED' ? "text-green-500" : "text-gray-400"} />
							<span className="font-bold text-gray-900 mt-2 max-w-[120px]">{movement.destination?.name || "Destino"}</span>
							<span className="text-xs text-gray-500">Destino</span>
						</div>
					</div>
				</div>

				{/* Info Card */}
				<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
					<div>
						<h3 className="text-lg font-bold text-gray-900 mb-6">Informações da Carga</h3>

						<div className="space-y-4">
							<div>
								<p className="text-sm text-gray-500">Lote</p>
								<p className="font-medium text-gray-900">{movement.lot?.code}</p>
								<p className="text-xs text-gray-500">{movement.lot?.discipline?.name} - {movement.lot?.schoolClass?.name}</p>
							</div>

							<div>
								<p className="text-sm text-gray-500">Quantidade</p>
								<p className="font-medium text-gray-900">{movement.quantity?.toLocaleString() || 0} livros</p>
								{movement.quantityReceived && movement.quantityReceived !== movement.quantity && (
									<p className="text-xs text-red-600">Recebido: {movement.quantityReceived.toLocaleString()} (divergência)</p>
								)}
								{movement.quantityReceived && movement.quantityReceived === movement.quantity && (
									<p className="text-xs text-green-600">✓ Recebido: {movement.quantityReceived.toLocaleString()}</p>
								)}
							</div>

							<hr className="border-gray-100" />

							<div className="grid grid-cols-2 gap-4">
								<div>
									<p className="text-sm text-gray-500 mb-1 flex items-center gap-1"><FiCalendar size={14} /> Saída</p>
									<p className="font-medium text-gray-900">{new Date(movement.departureDate).toLocaleDateString()}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500 mb-1 flex items-center gap-1"><FiCalendar size={14} /> Previsão</p>
									<p className="font-medium text-gray-900">{new Date(movement.expectedArrival).toLocaleDateString()}</p>
								</div>
							</div>

							{movement.arrivalDate && (
								<>
									<hr className="border-gray-100" />
									<div>
										<p className="text-sm text-gray-500 mb-1 flex items-center gap-1"><FiCheckCircle size={14} className="text-green-600" /> Chegada Real</p>
										<p className="font-medium text-gray-900">{new Date(movement.arrivalDate).toLocaleDateString()}</p>
									</div>
								</>
							)}

							<hr className="border-gray-100" />

							<div>
								<p className="text-sm text-gray-500">Motorista / Veículo</p>
								<p className="font-medium text-gray-900">{movement.driverName || "Não informado"}</p>
								<p className="text-sm text-gray-600">
									{movement.vehicleModel ? `${movement.vehicleModel} ` : ""}
									{movement.vehiclePlate ? `(${movement.vehiclePlate})` : ""}
								</p>
							</div>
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
