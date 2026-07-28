
import { useState } from "react";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Select from "../../components/common/form/Select";
import Modal from "../../components/common/Modal";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineCube,
	HiOutlineEye,
	HiOutlineExclamationCircle,
	HiOutlinePaperAirplane,
} from "react-icons/hi2";
import { FiSearch, FiLoader } from "react-icons/fi";
import { useProvinceLots, useSendLotToMunicipality } from "../../hooks/province/useProvinceLots";
import { useProvinceMunicipalities } from "../../hooks/province/useProvinceMunicipalities";
import type { ProvinceLot, ProvinceMunicipality } from "../../types/province";

export default function Lots() {
	const [page, setPage] = useState(1);
	const [searchTerm, setSearchTerm] = useState("");
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [selectedLot, setSelectedLot] = useState<ProvinceLot | null>(null);
	const [selectedMunicipality, setSelectedMunicipality] = useState("");
	const [quantityToSend, setQuantityToSend] = useState<number>(0);
	const [departureDate, setDepartureDate] = useState("");
	const [expectedArrival, setExpectedArrival] = useState("");
	const [driverName, setDriverName] = useState("");
	const [vehicleModel, setVehicleModel] = useState("");
	const [vehiclePlate, setVehiclePlate] = useState("");

	const { data, isLoading, isError, refetch } = useProvinceLots({ page, limit: 10, search: searchTerm });
	const { data: municipalitiesData } = useProvinceMunicipalities();
	const sendLotMutation = useSendLotToMunicipality();
	
	const lots = data?.data || [];
	const pagination = data?.pagination;
	const municipalities = municipalitiesData || [];

	const handleOpenModal = (lot: ProvinceLot) => {
		setSelectedLot(lot);
		setQuantityToSend(0);
		setSelectedMunicipality("");
		setDepartureDate("");
		setExpectedArrival("");
		setDriverName("");
		setVehicleModel("");
		setVehiclePlate("");
		setIsModalOpen(true);
	};

	const handleOpenDetailModal = (lot: ProvinceLot) => {
		setSelectedLot(lot);
		setIsDetailModalOpen(true);
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setSelectedLot(null);
		setSelectedMunicipality("");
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
		if (!selectedLot || !selectedMunicipality || quantityToSend <= 0) {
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
				municipalityId: selectedMunicipality,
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
					refetch(); // Recarregar dados
				},
			}
		);
	};

	const getStatusLabel = (status: string) => {
		switch (status) {
			case "AVAILABLE":
				return <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-medium">Disponível</span>;
			case "PENDING":
				return <span className="bg-yellow-100 text-yellow-800 px-2.5 py-0.5 rounded-full text-xs font-medium">Pendente</span>;
			case "DISTRIBUTED":
				return <span className="bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-medium">Distribuído</span>;
			case "EXHAUSTED":
				return <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full text-xs font-medium">Esgotado</span>;
			default:
				return status;
		}
	};

	return (
		<Container>
			<HeaderPage
				title="Gestão de Lotes"
				subtitle="Lotes recebidos do Ministério para distribuição"
				breadcrumbs={[{ label: "Província" }, { label: "Lotes" }]}
				icon={<HiOutlineCube size={24} />}
			/>

			{/* Search Bar */}
			<div className="mb-6">
				<div className="w-full md:w-96">
					<Input
						placeholder="Pesquisar lote..."
						icon={<FiSearch size={20} />}
						value={searchTerm}
						onChange={(e) => {
							setSearchTerm(e.target.value);
							setPage(1);
						}}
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
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Disciplina</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Classe</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Distribuição</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Quantidade</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Estado</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Ações</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-200">
							{isLoading ? (
								<tr>
									<td colSpan={7} className="px-6 py-8 text-center text-gray-500">
										<div className="flex justify-center items-center gap-2">
											<FiLoader className="animate-spin" /> Carregando...
										</div>
									</td>
								</tr>
							) : isError ? (
								<tr>
									<td colSpan={7} className="px-6 py-8 text-center">
										<div className="flex flex-col items-center justify-center text-red-600">
											<HiOutlineExclamationCircle size={32} className="mb-2" />
											<p>Erro ao carregar dados. Tente novamente.</p>
										</div>
									</td>
								</tr>
							) : lots.length === 0 ? (
								<tr>
									<td colSpan={7} className="px-6 py-8 text-center text-gray-500">
										Nenhum lote encontrado.
									</td>
								</tr>
							) : (
								lots.map((lot: ProvinceLot) => (
									<tr
										key={lot.id}
										className="hover:bg-gray-50 transition-colors cursor-pointer"
										onClick={() => handleOpenDetailModal(lot)}
									>
										<td className="px-6 py-4 text-sm font-medium text-gray-900">{lot.code}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{lot.discipline?.name || "N/A"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{lot.schoolClass?.name || "N/A"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">
											<div className="flex flex-col">
												{lot.distribution && lot.distribution.length > 0 ? (
											lot.distribution.slice(0, 2).map((d: { institutionName: string; quantity: number }, idx: number) => (
														<span key={idx} className="text-xs">
															{d.institutionName}: {d.quantity.toLocaleString()}
														</span>
													))
												) : (
													<span className="text-xs text-gray-400">No estoque da província</span>
												)}
												{lot.distribution && lot.distribution.length > 2 && (
													<span className="text-xs text-blue-600">+{lot.distribution.length - 2} locais</span>
												)}
											</div>
										</td>
										<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{lot.quantity.toLocaleString()}</td>
										<td className="px-6 py-4 text-center">
											{getStatusLabel(lot.status)}
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex justify-end gap-2">
												<Button
													variant="outline"
													size="sm"
													icon={<HiOutlinePaperAirplane size={18} />}
													title="Enviar para Município"
													className="border-0! text-green-600! hover:bg-green-50!"
													onClick={(e) => {
														e.stopPropagation();
														handleOpenModal(lot);
													}}
													disabled={lot.quantity <= 0 || lot.status === 'EXHAUSTED'}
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

				{/* Pagination */}
				{pagination && pagination.totalPages > 1 && (
					<div className="flex justify-end p-4 border-t border-gray-200 gap-2">
						<Button
							variant="outline"
							disabled={page === 1}
							onClick={() => setPage(p => Math.max(1, p - 1))}
						>
							Anterior
						</Button>
						<span className="flex items-center px-2 text-sm text-gray-600">
							Página {pagination.page} de {pagination.totalPages}
						</span>
						<Button
							variant="outline"
							disabled={page === pagination.totalPages}
							onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
						>
							Próxima
						</Button>
					</div>
				)}
			</div>

			{/* Modal de Envio para Município */}
			<Modal
				isOpen={isModalOpen}
				onClose={handleCloseModal}
				title="Enviar Lote para Município"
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
									<span className="text-gray-500">Disciplina:</span>
									<span className="ml-2 font-medium">{selectedLot.discipline?.name || "N/A"}</span>
								</div>
								<div>
									<span className="text-gray-500">Classe:</span>
									<span className="ml-2 font-medium">{selectedLot.schoolClass?.name || "N/A"}</span>
								</div>
								<div>
									<span className="text-gray-500">Quantidade Disponível:</span>
									<span className="ml-2 font-medium text-green-600">{selectedLot.quantity.toLocaleString()}</span>
								</div>
							</div>
						</div>

						<div>
							<Select
								label="Município de Destino"
								placeholder="Selecione o município"
								value={selectedMunicipality}
								onChange={(e) => setSelectedMunicipality(e.target.value)}
							options={municipalities.map((m: ProvinceMunicipality) => ({
									value: m.id,
									label: m.name,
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
								max={selectedLot.quantity}
								required
								fullWidth
							/>
							<p className="text-xs text-gray-500 mt-1">
								Máximo: {selectedLot.quantity.toLocaleString()} unidades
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
								disabled={sendLotMutation.isPending}
							>
								Cancelar
							</Button>
							<Button
								variant="primary"
								onClick={handleSendLot}
								disabled={
									!selectedMunicipality ||
									quantityToSend <= 0 ||
									quantityToSend > selectedLot.quantity ||
									!departureDate ||
									!expectedArrival ||
									sendLotMutation.isPending
								}
								icon={sendLotMutation.isPending ? <FiLoader className="animate-spin" /> : <HiOutlinePaperAirplane size={18} />}
							>
								{sendLotMutation.isPending ? "Enviando..." : "Enviar Lote"}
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
									<p className="text-sm text-gray-500">Disciplina</p>
									<p className="font-semibold text-gray-900">{selectedLot.discipline?.name || "N/A"}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Classe</p>
									<p className="font-semibold text-gray-900">{selectedLot.schoolClass?.name || "N/A"}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Quantidade Disponível na Província</p>
									<p className="font-semibold text-green-600 text-lg">{selectedLot.quantity.toLocaleString()}</p>
								</div>
								<div>
									<p className="text-sm text-gray-500">Data de Recebimento</p>
									<p className="font-semibold text-gray-900">{selectedLot.date || "N/A"}</p>
								</div>
							</div>
						</div>

						{/* Distribuição do Lote */}
						{selectedLot.distribution && selectedLot.distribution.length > 0 && (
							<div className="border-t pt-4">
								<h4 className="font-semibold text-gray-700 mb-3">Distribuição do Lote por Instituição</h4>
								<div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
									<table className="w-full text-sm">
										<thead className="bg-gray-50">
											<tr>
												<th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Instituição</th>
												<th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Quantidade</th>
											</tr>
										</thead>
										<tbody className="divide-y divide-gray-200">
											{selectedLot.distribution.map((dist, idx) => (
												<tr key={idx} className="hover:bg-gray-50">
													<td className="px-4 py-3 text-gray-900">{dist.institutionName}</td>
													<td className="px-4 py-3 text-right font-semibold text-gray-900">
														{dist.quantity.toLocaleString()}
													</td>
												</tr>
											))}
											<tr className="bg-gray-50 font-semibold">
												<td className="px-4 py-3 text-gray-900">Total em Todas as Instituições</td>
												<td className="px-4 py-3 text-right text-gray-900">
													{selectedLot.distribution.reduce((sum, d) => sum + d.quantity, 0).toLocaleString()}
												</td>
											</tr>
										</tbody>
									</table>
								</div>
							</div>
						)}

						{/* Ações */}
						<div className="flex justify-between items-center pt-4 border-t">
							<Button
								variant="primary"
								icon={<HiOutlinePaperAirplane size={18} />}
								onClick={() => {
									handleCloseDetailModal();
									handleOpenModal(selectedLot);
								}}
								disabled={selectedLot.quantity <= 0 || selectedLot.status === 'EXHAUSTED'}
							>
								Enviar para Município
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
