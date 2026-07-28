import { useState } from "react";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Select from "../../components/common/form/Select";
import Modal from "../../components/common/Modal";
import Container from "../../components/layout/municipality/Container";
import {
	HiOutlineCube,
	HiOutlineEye,
	HiOutlineExclamationCircle,
	HiOutlinePaperAirplane,
} from "react-icons/hi2";
import { FiSearch, FiLoader } from "react-icons/fi";
import { useMunicipalityLots, useSendLotToSchool } from "../../hooks/municipality/useMunicipalityLots";
import { useSchools } from "../../hooks/municipality/useSchools";

export default function Lots() {
	const [searchTerm, setSearchTerm] = useState("");
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [selectedLot, setSelectedLot] = useState<any | null>(null);
	const [selectedSchool, setSelectedSchool] = useState("");
	const [quantityToSend, setQuantityToSend] = useState<number>(0);
	const [departureDate, setDepartureDate] = useState("");
	const [expectedArrival, setExpectedArrival] = useState("");
	const [driverName, setDriverName] = useState("");
	const [vehicleModel, setVehicleModel] = useState("");
	const [vehiclePlate, setVehiclePlate] = useState("");

	const { receivedLots, sentLots, isLoading } = useMunicipalityLots();
	const { schools } = useSchools();
	const sendLotMutation = useSendLotToSchool();

	const handleOpenModal = (lot: any) => {
		setSelectedLot(lot);
		setQuantityToSend(0);
		setSelectedSchool("");
		setDepartureDate("");
		setExpectedArrival("");
		setDriverName("");
		setVehicleModel("");
		setVehiclePlate("");
		setIsModalOpen(true);
	};

	const handleOpenDetailModal = (lot: any) => {
		setSelectedLot(lot);
		setIsDetailModalOpen(true);
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setSelectedLot(null);
		setSelectedSchool("");
		setQuantityToSend(0);
		setDepartureDate("");
		setExpectedArrival("");
		setDriverName("");
		setVehicleModel("");
		setVehiclePlate("");
	};

	const handleCloseDetailModal = () => {
		setIsDetailModalOpen(false);
		setSelectedLot(null);
	};

	const handleSendLot = () => {
		if (!selectedLot || !selectedSchool || quantityToSend <= 0) {
			return;
		}

		if (quantityToSend > selectedLot.quantity) {
			alert("Quantidade inválida! Não pode exceder a quantidade disponível.");
			return;
		}

		if (!departureDate || !expectedArrival) {
			alert("Por favor, preencha as datas de saída e chegada prevista.");
			return;
		}

		if (new Date(expectedArrival) <= new Date(departureDate)) {
			alert("A data prevista de chegada deve ser posterior à data de saída.");
			return;
		}
		sendLotMutation.mutate(
			{
				lotId: selectedLot.id,
				schoolId: selectedSchool,
				quantity: quantityToSend,
				departureDate: new Date(departureDate),
				expectedArrival: new Date(expectedArrival),
				driverName: driverName || undefined,
				vehicleModel: vehicleModel || undefined,
				vehiclePlate: vehiclePlate || undefined,
			},
			{
				onSuccess: () => {
					handleCloseModal();
				},
			}
		);
	};

	const filteredLots = (receivedLots || []).filter((lot: any) =>
		lot.code?.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const getStatusLabel = (status: string) => {
		switch (status?.toLowerCase()) {
			case "available":
				return <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-medium">Disponível</span>;
			case "exhausted":
				return <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full text-xs font-medium">Esgotado</span>;
			default:
				return <span className="bg-yellow-100 text-yellow-800 px-2.5 py-0.5 rounded-full text-xs font-medium">{status}</span>;
		}
	};

	if (isLoading) {
		return (
			<Container>
				<div className="p-8 text-center">Carregando lotes...</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Gestão de Lotes"
				subtitle="Lotes recebidos da Província para distribuição"
				breadcrumbs={[{ label: "Município" }, { label: "Lotes" }]}
				icon={<HiOutlineCube size={24} />}
			/>

			{/* Search Bar */}
			<div className="mb-6">
				<div className="w-full md:w-96">
					<Input
						placeholder="Pesquisar lote..."
						icon={<FiSearch size={20} />}
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						fullWidth
					/>
				</div>
			</div>

			{/* Table */}
			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-gray-50 border-b border-gray-200">
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Código</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Origem</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Itens</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Quantidade</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Estado</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Ações</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-200">
							{isLoading ? (
								<tr>
									<td colSpan={6} className="px-6 py-8 text-center text-gray-500">
										<div className="flex justify-center items-center gap-2">
											<FiLoader className="animate-spin" /> Carregando...
										</div>
									</td>
								</tr>
							) : filteredLots.length === 0 ? (
								<tr>
									<td colSpan={6} className="px-6 py-8 text-center text-gray-500">
										Nenhum lote encontrado.
									</td>
								</tr>
							) : (
								filteredLots.map((lot: any) => (
									<tr
										key={lot.id}
										className="hover:bg-gray-50 transition-colors cursor-pointer"
										onClick={() => handleOpenDetailModal(lot)}
									>
										<td className="px-6 py-4 text-sm font-medium text-gray-900">{lot.code}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{lot.origin || "N/A"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{lot.items || "N/A"}</td>
										<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{lot.quantity?.toLocaleString() || 0}</td>
										<td className="px-6 py-4 text-center">
											{getStatusLabel(lot.status)}
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex justify-end gap-2">
												<Button
													variant="outline"
													size="sm"
													icon={<HiOutlinePaperAirplane size={18} />}
													title="Enviar para Escola"
													className="border-0! text-green-600! hover:bg-green-50!"
													onClick={(e) => {
														e.stopPropagation();
														handleOpenModal(lot);
													}}
													disabled={!lot.quantity || lot.quantity <= 0 || lot.status === 'exhausted'}
												>
													{""}
												</Button>
												<Button
													variant="outline"
													size="sm"
													icon={<HiOutlineEye size={18} />}
													title="Ver Detalhes"
													className="border-0! text-[#163F5E]! hover:bg-[#163F5E]/10!"
													onClick={(e) => {
														e.stopPropagation();
														handleOpenDetailModal(lot);
													}}
												>
													{""}
												</Button>
											</div>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>

			{/* Modal de Envio para Escola */}
			<Modal
				isOpen={isModalOpen}
				onClose={handleCloseModal}
				title="Enviar Lote para Escola"
				size="lg"
			>
				{selectedLot && (
					<div className="space-y-4">
						<div className="bg-gray-50 p-4 rounded-lg">
							<h4 className="font-semibold text-gray-700 mb-2">Informações do Lote</h4>
							<div className="grid grid-cols-2 gap-2 text-sm">
								<div>
									<span className="text-gray-500">Código:</span>
									<span className="ml-2 font-medium">{selectedLot.code}</span>
								</div>
								<div>
									<span className="text-gray-500">Itens:</span>
									<span className="ml-2 font-medium">{selectedLot.items || "N/A"}</span>
								</div>
								<div>
									<span className="text-gray-500">Origem:</span>
									<span className="ml-2 font-medium">{selectedLot.origin || "N/A"}</span>
								</div>
								<div>
									<span className="text-gray-500">Quantidade Disponível:</span>
									<span className="ml-2 font-medium text-green-600">{selectedLot.quantity?.toLocaleString() || 0}</span>
								</div>
							</div>
						</div>

						<div>
							<Select
								label="Escola de Destino"
								placeholder="Selecione a escola"
								value={selectedSchool}
								onChange={(e) => setSelectedSchool(e.target.value)}
								options={schools.map((s: any) => ({
									value: s.id,
									label: s.name,
								}))}
								required
								fullWidth
							/>
						</div>

						<div>
							<Input
								label="Quantidade a Enviar"
								type="number"
								placeholder="Digite a quantidade"
								value={quantityToSend || ""}
								onChange={(e) => setQuantityToSend(Number(e.target.value))}
								min={1}
								max={selectedLot.quantity || 0}
								required
								fullWidth
							/>
							<p className="text-xs text-gray-500 mt-1">
								Máximo: {selectedLot.quantity?.toLocaleString() || 0} unidades
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<Input
								label="Data de Saída"
								type="date"
								value={departureDate}
								onChange={(e) => setDepartureDate(e.target.value)}
								required
								fullWidth
							/>
							<Input
								label="Data Prevista de Chegada"
								type="date"
								value={expectedArrival}
								onChange={(e) => setExpectedArrival(e.target.value)}
								required
								fullWidth
							/>
						</div>

						<div className="border-t pt-4">
							<h5 className="font-semibold text-gray-700 mb-3">Informações de Transporte (Opcional)</h5>
							<div className="space-y-4">
								<Input
									label="Nome do Motorista"
									placeholder="Ex: João Silva"
									value={driverName}
									onChange={(e) => setDriverName(e.target.value)}
									fullWidth
								/>
								<div className="grid grid-cols-2 gap-4">
									<Input
										label="Modelo do Veículo"
										placeholder="Ex: Toyota Hilux"
										value={vehicleModel}
										onChange={(e) => setVehicleModel(e.target.value)}
										fullWidth
									/>
									<Input
										label="Placa do Veículo"
										placeholder="Ex: LD-12-34-AB"
										value={vehiclePlate}
										onChange={(e) => setVehiclePlate(e.target.value)}
										fullWidth
									/>
								</div>
							</div>
						</div>

						<div className="flex justify-end gap-2 pt-4">
							<Button
								variant="outline"
								onClick={handleCloseModal}
							>
								Cancelar
							</Button>
							<Button
								variant="primary"
								onClick={handleSendLot}
								disabled={
									!selectedSchool ||
									quantityToSend <= 0 ||
									quantityToSend > (selectedLot.quantity || 0) ||
									!departureDate ||
									!expectedArrival
								}
								icon={<HiOutlinePaperAirplane size={18} />}
							>
								Enviar Lote
							</Button>
						</div>
					</div>
				)}
			</Modal>

			{/* Modal de Detalhes do Lote */}
			<Modal
				isOpen={isDetailModalOpen}
				onClose={handleCloseDetailModal}
				title="Detalhes do Lote"
				size="lg"
			>
				{selectedLot && (
					<div className="space-y-6">
						{/* Informações Principais */}
						<div className="bg-gray-50 p-4 rounded-lg">
							<h4 className="font-semibold text-gray-700 mb-3">Informações do Lote</h4>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<p className="text-sm text-gray-500">Código</p>
									<p className="font-semibold text-gray-900">{selectedLot.code}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Estado</p>
									<div className="mt-1">{getStatusLabel(selectedLot.status)}</div>
								</div>
								<div>
									<p className="text-sm text-gray-500">Origem</p>
									<p className="font-semibold text-gray-900">{selectedLot.origin || "N/A"}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Itens</p>
									<p className="font-semibold text-gray-900">{selectedLot.items || "N/A"}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Quantidade Disponível</p>
									<p className="font-semibold text-green-600 text-lg">{selectedLot.quantity?.toLocaleString() || 0}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Data de Recebimento</p>
									<p className="font-semibold text-gray-900">{selectedLot.date || "N/A"}</p>
								</div>
							</div>
						</div>

						{/* Ações */}
						<div className="flex justify-between items-center pt-4 border-t">
							<Button
								variant="primary"
								icon={<HiOutlinePaperAirplane size={18} />}
								onClick={() => {
									handleCloseDetailModal();
									handleOpenModal(selectedLot);
								}}
								disabled={!selectedLot.quantity || selectedLot.quantity <= 0 || selectedLot.status === 'exhausted'}
							>
								Enviar para Escola
							</Button>
							<Button
								variant="outline"
								onClick={handleCloseDetailModal}
							>
								Fechar
							</Button>
						</div>
					</div>
				)}
			</Modal>
		</Container>
	);
}
