import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Modal from "../../components/common/Modal";
import Input from "../../components/common/form/Input";
import Select from "../../components/common/form/Select";
import { FiArrowLeft, FiPackage, FiTruck, FiCheckCircle, FiClock, FiMapPin, FiLoader, FiAlertCircle, FiSend, FiCalendar, FiUser } from "react-icons/fi";
import { useLot } from "../../hooks/ministry/useLot";
import { useMovementManagement } from "../../hooks/ministry/useMovement";
import useInstitutionManagement from "../../hooks/ministry/useInstitution";
import { toastSuccess, toastError, toastWarning } from "../../utils/toast.utils";

export default function LotDetailMinistry() {
	const navigate = useNavigate();
	const { id } = useParams();

	const { data: response, isLoading, isError, refetch } = useLot(id || "");
	const lot = response?.data;

	const { createMovement, isCreating } = useMovementManagement();

	// Modal state
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [destinationId, setDestinationId] = useState("");
	const [quantity, setQuantity] = useState("");
	const [departureDate, setDepartureDate] = useState("");
	const [expectedArrival, setExpectedArrival] = useState("");
	const [driverName, setDriverName] = useState("");
	const [vehicleModel, setVehicleModel] = useState("");
	const [vehiclePlate, setVehiclePlate] = useState("");
	const [justification, setJustification] = useState("");

	// Carregar instituições para selecionar destino
	const { institutions } = useInstitutionManagement({ page: 1, limit: 1000 });
	const provincialInstitutions = institutions.filter(i => i.type === 'PROVINCIAL');
	const institutionOptions = provincialInstitutions.map(i => ({ value: i.id, label: i.name }));

	// Helper for timeline
	const steps = [
		{ id: "AVAILABLE", label: "Disponível" },
		{ id: "PENDING", label: "Em Trânsito" },
		{ id: "DISTRIBUTED", label: "Distribuído" },
	];

	// Handle send lot (create movement)
	const handleSendLot = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!destinationId || !quantity || !departureDate || !expectedArrival) {
			toastWarning("Preencha todos os campos obrigatórios");
			return;
		}

		// Validar quantidade
		const ministryLoc = (lot?.distribution as any)?.locations?.find((l: any) => l.institutionId === lot?.originId);
		const availableAtOrigin = ministryLoc?.quantity || 0;

		const quantityNum = parseInt(quantity);
		if (quantityNum <= 0 || quantityNum > availableAtOrigin) {
			toastWarning(`Quantidade inválida. Deve ser entre 1 e ${availableAtOrigin}`);
			return;
		}

		// Validar que data de chegada é depois da saída
		if (new Date(expectedArrival) <= new Date(departureDate)) {
			toastWarning("A data prevista de chegada deve ser posterior à data de saída");
			return;
		}

		try {
			await createMovement({
				lotId: lot!.id,
				originId: lot!.originId,
				destinationId: destinationId,
				quantity: quantityNum,
				departureDate: new Date(departureDate),
				expectedArrival: new Date(expectedArrival),
				driverName: driverName || undefined,
				vehicleModel: vehicleModel || undefined,
				vehiclePlate: vehiclePlate || undefined,
				justification: justification || undefined,
			});

			toastSuccess("Lote enviado com sucesso! Rastreamento criado.");
			setIsModalOpen(false);
			resetForm();

			// Refetch lot data to show updated status
			await refetch();

			// Redirect to tracking
			setTimeout(() => {
				navigate("/ministry/tracking");
			}, 1500);
		} catch (error: any) {
			console.error("Failed to send lot", error);
			const errorMessage = error.response?.data?.message || error.message || "Erro ao enviar lote. Tente novamente.";
			toastError(errorMessage);
		}
	};

	const resetForm = () => {
		setDestinationId("");
		setQuantity("");
		setDepartureDate("");
		setExpectedArrival("");
		setDriverName("");
		setVehicleModel("");
		setVehiclePlate("");
		setJustification("");
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		resetForm();
	};

	if (isLoading) {
		return (
			<Container>
				<div className="flex flex-col items-center justify-center h-64">
					<FiLoader className="w-10 h-10 text-blue-600 animate-spin mb-4" />
					<p className="text-gray-500">Carregando detalhes do lote...</p>
				</div>
			</Container>
		);
	}

	if (isError || !lot) {
		return (
			<Container>
				<div className="flex flex-col items-center justify-center h-64">
					<FiAlertCircle className="w-10 h-10 text-red-500 mb-4" />
					<h3 className="text-lg font-bold text-gray-900 mb-2">Lote não encontrado</h3>
					<p className="text-gray-500 mb-6">Não foi possível carregar as informações deste lote.</p>
					<Button onClick={() => navigate("/ministry/lots")}>
						Voltar para Lista
					</Button>
				</div>
			</Container>
		);
	}

	const currentStepIndex = steps.findIndex(s => s.id === lot.status);

	return (
		<Container>
			<Button
				onClick={() => navigate("/ministry/lots")}
				variant="outline"
				className="mb-4 border-none text-gray-500 hover:text-gray-700 pl-0"
				icon={<FiArrowLeft />}
			>
				Voltar para Lista
			</Button>

			<div className="flex justify-between items-start mb-6">
				<HeaderPage
					title={`Detalhe do Lote: ${lot.code}`}
					subtitle="Rastreamento e informações completas"
					icon={<FiPackage size={28} />}
				/>
				<div className="flex items-center gap-3">
					<span className={`px-4 py-1.5 rounded-full font-bold text-sm
						${lot.status === 'DISTRIBUTED' ? 'bg-green-100 text-green-800' :
							lot.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
								lot.status === 'EXHAUSTED' ? 'bg-red-100 text-red-800' :
									'bg-blue-100 text-blue-800'}`}>
						{lot.status === 'DISTRIBUTED' ? 'DISTRIBUÍDO' :
							lot.status === 'PENDING' ? 'EM TRÂNSITO' :
								lot.status === 'EXHAUSTED' ? 'ESGOTADO' : 'DISPONÍVEL'}
					</span>

					{/* Show "Send Lot" button if there is quantity available at origin */}
					{((lot.distribution as any)?.locations?.find((l: any) => l.institutionId === lot?.originId)?.quantity || 0) > 0 && (
						<Button
							onClick={() => setIsModalOpen(true)}
							icon={<FiSend size={18} />}
							className="bg-[#A49788] hover:bg-[#8B7E6F] text-white"
						>
							Enviar Lote
						</Button>
					)}
				</div>
			</div>

			{/* Timeline */}
			<div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 mb-6">
				<div className="relative flex justify-between">
					{/* Line background - only show if status is in our steps (AVAILABLE, PENDING, DISTRIBUTED) */}
					{currentStepIndex !== -1 && (
						<>
							<div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2 rounded-full" />

							{/* Active Line (progress) */}
							<div
								className="absolute top-1/2 left-0 h-1 bg-[#A49788] -z-10 -translate-y-1/2 rounded-full transition-all duration-500"
								style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
							/>
						</>
					)}

					{steps.map((step, index) => {
						const isCompleted = index <= currentStepIndex;
						const isCurrent = index === currentStepIndex;

						return (
							<div key={step.id} className="flex flex-col items-center bg-white px-2">
								<div className={`
                                    w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300
                                    ${isCompleted ? 'bg-[#A49788] border-[#A49788] text-white' : 'bg-white border-gray-300 text-gray-400'}
                                    ${isCurrent ? 'ring-4 ring-orange-100 scale-110' : ''}
                                `}>
									{index === 0 && <FiPackage size={16} />}
									{index === 1 && <FiTruck size={16} />}
									{index === 2 && <FiCheckCircle size={16} />}
								</div>
								<span className={`mt-3 text-sm font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
									{step.label}
								</span>
							</div>
						);
					})}
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* General Info */}
				<div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
					<h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
						<FiPackage className="text-gray-400" />
						Informações Gerais
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div>
							<p className="text-sm text-gray-500 mb-1">Disciplina</p>
							<p className="text-base font-medium text-gray-900">{lot.discipline?.name || "N/A"}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Classe</p>
							<p className="text-base font-medium text-gray-900">{lot.schoolClass?.name || "N/A"}</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Quantidade</p>
							<p className="text-base font-medium text-gray-900">{lot.quantity.toLocaleString()} livros</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Data de Criação</p>
							<p className="text-base font-medium text-gray-900">{new Date(lot.createdAt).toLocaleDateString()}</p>
						</div>
						<div className="md:col-span-2 border-t border-gray-100 pt-4 mt-2">
							<div className="flex flex-col md:flex-row gap-8">
								<div>
									<p className="text-sm text-gray-500 mb-1">Origem</p>
									<p className="text-base font-medium text-gray-900 flex items-center gap-2">
										<FiMapPin className="text-red-400" />
										{lot.origin?.name || "N/A"}
									</p>
								</div>
								<div className="hidden md:block border-l border-gray-200"></div>
								<div className="flex-1">
									<p className="text-sm text-gray-500 mb-1 text-center md:text-left">Estado do Lote</p>
									<div className="flex gap-4 items-center justify-center md:justify-start">
										<div className="text-center">
											<p className="text-xs text-gray-400 uppercase">Em Estoque</p>
											<p className="text-lg font-bold text-blue-900">
												{(lot.distribution as any)?.distributed.toLocaleString()}
											</p>
										</div>
										<div className="text-center">
											<p className="text-xs text-gray-400 uppercase">Em Trânsito</p>
											<p className="text-lg font-bold text-orange-600">
												{(lot.distribution as any)?.inTransit.toLocaleString()}
											</p>
										</div>
										<div className="text-center">
											<p className="text-xs text-gray-400 uppercase">Total</p>
											<p className="text-lg font-bold text-gray-900">
												{lot.quantity.toLocaleString()}
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Distribution List */}
				<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
					<h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
						<FiMapPin className="text-gray-400" />
						Distribuição por Localidade
					</h3>
					<div className="space-y-3">
						{(lot.distribution as any)?.locations?.length > 0 ? (
							(lot.distribution as any).locations.map((loc: any, idx: number) => (
								<div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
									<div>
										<p className="text-sm font-bold text-gray-800">{loc.institutionName}</p>
										<p className="text-xs text-gray-500">{loc.institutionType === 'MINISTRY' ? 'Armazém de Origem' : 'Delegação Provincial'}</p>
									</div>
									<div className="text-right">
										<p className="text-sm font-bold text-blue-900">{loc.quantity.toLocaleString()} livros</p>
										<p className="text-xs text-gray-400">
											{((loc.quantity / lot.quantity) * 100).toFixed(1)}% do lote
										</p>
									</div>
								</div>
							))
						) : (
							<p className="text-sm text-gray-500 italic">Nenhuma distribuição registrada.</p>
						)}
					</div>
				</div>

				{/* Tracking History */}
				<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
					<h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
						<FiClock className="text-gray-400" />
						Histórico
					</h3>
					<div className="relative border-l border-gray-200 ml-3 space-y-6 pl-6 pb-2">
						{Array.isArray(lot.history) && lot.history.length > 0 ? (
							lot.history.map((event: any, idx: number) => (
								<div key={idx} className="relative">
									<div className={`
										absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white
										${event.type === 'system' ? 'bg-gray-400' :
											event.type === 'transport' ? 'bg-blue-400' : 'bg-green-500'}
									`} />
									<p className="text-xs text-gray-500 mb-0.5">{new Date(event.date).toLocaleString()}</p>
									<p className="text-sm font-bold text-gray-900">{event.action}</p>
									<p className="text-sm text-gray-600">{event.description}</p>
								</div>
							))
						) : (
							<p className="text-sm text-gray-500 italic">Nenhum histórico disponível.</p>
						)}
					</div>
				</div>
			</div>

			{/* Modal: Send Lot (Create Movement) */}
			<Modal
				isOpen={isModalOpen}
				onClose={handleCloseModal}
				title="Enviar Lote - Criar Rastreamento"
				size="lg"
			>
				<form onSubmit={handleSendLot} className="space-y-4">
					<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
						<p className="text-sm text-blue-900 font-medium mb-1">
							📦 Lote: {lot?.code}
						</p>
						<p className="text-sm text-blue-700">
							{lot?.discipline?.name} - {lot?.schoolClass?.name}
						</p>
						<p className="text-sm text-blue-700 mt-1">
							<strong>Quantidade na Origem (Disponível):</strong> {
								((lot?.distribution as any)?.locations?.find((l: any) => l.institutionId === lot?.originId)?.quantity || 0).toLocaleString()
							} livros
						</p>
					</div>

					<Select
						label="Destino (Província)"
						options={institutionOptions}
						value={destinationId}
						onChange={(e) => setDestinationId(e.target.value)}
						required
						fullWidth
						placeholder="Selecione a província destino"
					/>

					<Input
						label="Quantidade a Enviar"
						type="number"
						placeholder={`Máximo: ${(lot?.distribution as any)?.locations?.find((l: any) => l.institutionId === lot?.originId)?.quantity || 0}`}
						value={quantity}
						onChange={(e) => setQuantity(e.target.value)}
						required
						fullWidth
						min="1"
						max={(lot?.distribution as any)?.locations?.find((l: any) => l.institutionId === lot?.originId)?.quantity || 0}
					/>

					<hr className="border-gray-200 my-4" />

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input
							label="Data de Saída"
							type="datetime-local"
							value={departureDate}
							onChange={(e) => setDepartureDate(e.target.value)}
							icon={<FiCalendar size={20} />}
							required
							fullWidth
						/>
						<Input
							label="Previsão de Chegada"
							type="datetime-local"
							value={expectedArrival}
							onChange={(e) => setExpectedArrival(e.target.value)}
							icon={<FiCalendar size={20} />}
							required
							fullWidth
						/>
					</div>

					<hr className="border-gray-200" />

					<p className="text-sm text-gray-600 font-medium">
						Informações de Transporte <span className="text-gray-400 font-normal">(Opcional)</span>
					</p>

					<Input
						label="Nome do Motorista"
						placeholder="Ex: João Silva"
						value={driverName}
						onChange={(e) => setDriverName(e.target.value)}
						icon={<FiUser size={20} />}
						fullWidth
					/>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input
							label="Modelo do Veículo"
							placeholder="Ex: Toyota Hilux"
							value={vehicleModel}
							onChange={(e) => setVehicleModel(e.target.value)}
							icon={<FiTruck size={20} />}
							fullWidth
						/>
						<Input
							label="Placa do Veículo"
							placeholder="Ex: ABC-1234"
							value={vehiclePlate}
							onChange={(e) => setVehiclePlate(e.target.value)}
							icon={<FiTruck size={20} />}
							fullWidth
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Observações/Justificativa
						</label>
						<textarea
							value={justification}
							onChange={(e) => setJustification(e.target.value)}
							placeholder="Observações sobre o envio..."
							className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A49788] focus:border-transparent resize-none"
							rows={3}
						/>
					</div>

					<div className="flex justify-end gap-3 pt-4">
						<Button
							type="button"
							onClick={handleCloseModal}
							variant="outline"
							disabled={isCreating}
						>
							Cancelar
						</Button>
						<Button
							type="submit"
							icon={<FiSend size={18} />}
							disabled={isCreating}
							className="bg-[#A49788] hover:bg-[#8B7E6F] text-white"
						>
							{isCreating ? "Enviando..." : "Enviar Lote"}
						</Button>
					</div>
				</form>
			</Modal>
		</Container>
	);
}
