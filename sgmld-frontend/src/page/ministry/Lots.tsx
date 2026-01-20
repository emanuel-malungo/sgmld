import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import { FiPackage, FiPlus, FiSearch, FiLoader, FiSend, FiCalendar, FiUser, FiTruck } from "react-icons/fi";
import { useLotManagement } from "../../hooks/ministry/useLot";
import { useMovementManagement } from "../../hooks/ministry/useMovement";
import useInstitutionManagement from "../../hooks/ministry/useInstitution";
import { useActiveDisciplines, useActiveSchoolClasses } from "../../hooks/ministry/useCatalog";
import type { LotStatus, LotResponse } from "../../types/ministry/lot.types";
import Modal from "../../components/common/Modal";
import { toastSuccess, toastError, toastWarning } from "../../utils/toast.utils";

export default function LotsMinistry() {
	const navigate = useNavigate();
	const [page, setPage] = useState(1);
	const [searchTerm, setSearchTerm] = useState("");
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isSendModalOpen, setIsSendModalOpen] = useState(false);
	const [selectedLot, setSelectedLot] = useState<LotResponse['data'] | null>(null);

	// Movement Form State
	const [destinationId, setDestinationId] = useState("");
	const [sendQuantity, setSendQuantity] = useState("");
	const [departureDate, setDepartureDate] = useState("");
	const [expectedArrival, setExpectedArrival] = useState("");
	const [driverName, setDriverName] = useState("");
	const [vehicleModel, setVehicleModel] = useState("");
	const [vehiclePlate, setVehiclePlate] = useState("");
	const [justification, setJustification] = useState("");

	// Batch Create Form State
	// Removido: selectedDestination (destino é definido via Movement, não na criação do lote)
	const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>([]);
	const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
	const [quantity, setQuantity] = useState("");

	// Data Hooks
	const {
		lots,
		pagination,
		isLoading,
		createBatchLots,
		isCreatingBatch
	} = useLotManagement({
		page,
		limit: 10,
		search: searchTerm,
	});

	const disciplinesQuery = useActiveDisciplines();
	const disciplinesList = Array.isArray(disciplinesQuery.data) ? disciplinesQuery.data : [];

	const classesQuery = useActiveSchoolClasses();
	const classesList = Array.isArray(classesQuery.data) ? classesQuery.data : [];

	const { createMovement, isCreating: isSending } = useMovementManagement();
	const { institutions } = useInstitutionManagement({ page: 1, limit: 1000 });
	const provincialInstitutions = institutions.filter(i => i.type === 'PROVINCIAL');
	const institutionOptions = provincialInstitutions.map(i => ({ value: i.id, label: i.name }));

	const handleOpenSendModal = (lot: any, e: React.MouseEvent) => {
		e.stopPropagation();
		setSelectedLot(lot);

		// Encontrar quantidade no Ministério (origem)
		const ministryLoc = lot.distribution?.locations?.find((l: any) => l.institutionType === 'MINISTRY');
		const availableAtMinistry = ministryLoc?.quantity || 0;

		setSendQuantity(availableAtMinistry.toString());
		setIsSendModalOpen(true);
	};

	const handleSendLotDirect = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!selectedLot || !destinationId || !sendQuantity || !departureDate || !expectedArrival) {
			toastWarning("Preencha todos os campos obrigatórios");
			return;
		}

		const quantityNum = parseInt(sendQuantity);
		if (quantityNum <= 0 || quantityNum > selectedLot.quantity) {
			toastWarning(`Quantidade inválida. Deve ser entre 1 e ${selectedLot.quantity}`);
			return;
		}

		if (new Date(expectedArrival) <= new Date(departureDate)) {
			toastWarning("A data prevista de chegada deve ser posterior à data de saída");
			return;
		}

		try {
			await createMovement({
				lotId: selectedLot.id,
				originId: selectedLot.originId,
				destinationId: destinationId,
				quantity: quantityNum,
				departureDate: new Date(departureDate),
				expectedArrival: new Date(expectedArrival),
				driverName: driverName || undefined,
				vehicleModel: vehicleModel || undefined,
				vehiclePlate: vehiclePlate || undefined,
				justification: justification || undefined,
			});

			toastSuccess("Lote enviado com sucesso!");
			setIsSendModalOpen(false);
			resetSendForm();
		} catch (error: any) {
			console.error("Failed to send lot", error);
			const errorMessage = error.response?.data?.message || error.message || "Erro ao enviar lote.";
			toastError(errorMessage);
		}
	};

	const resetSendForm = () => {
		setSelectedLot(null);
		setDestinationId("");
		setSendQuantity("");
		setDepartureDate("");
		setExpectedArrival("");
		setDriverName("");
		setVehicleModel("");
		setVehiclePlate("");
		setJustification("");
	};

	const handleCreateBatch = async (e: React.FormEvent) => {
		e.preventDefault();
		if (selectedDisciplines.length === 0 || selectedClasses.length === 0 || !quantity) {
			toastWarning("Preencha todos os campos obrigatórios");
			return;
		}

		try {
			// Lote é criado no estoque do Ministério (sem destinationId)
			// Para enviar para província, use Movimentações
			const payload = {
				disciplineIds: selectedDisciplines,
				classIds: selectedClasses,
				quantity: parseInt(quantity),
			};

			console.log('Payload enviado:', payload);

			await createBatchLots(payload);

			setIsModalOpen(false);
			resetForm();
			toastSuccess("Lotes criados com sucesso! Use 'Movimentações' para enviar às províncias.");
		} catch (error: any) {
			console.error("Failed to create lots", error);
			console.error("Error response:", error.response?.data);
			const errorMessage = error.response?.data?.message || error.message || "Erro ao criar lotes. Tente novamente.";
			toastError(errorMessage);
		}
	};

	const resetForm = () => {
		setSelectedDisciplines([]);
		setSelectedClasses([]);
		setQuantity("");
	};

	const toggleSelection = (item: string, list: string[], setList: (l: string[]) => void) => {
		if (list.includes(item)) {
			setList(list.filter(i => i !== item));
		} else {
			setList([...list, item]);
		}
	};

	const getStatusLabel = (status: LotStatus) => {
		switch (status) {
			case "AVAILABLE": return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">Disponível</span>;
			case "PENDING": return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Pendente</span>;
			case "DISTRIBUTED": return <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Distribuído</span>;
			case "EXHAUSTED": return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">Esgotado</span>;
			default: return status;
		}
	}

	return (
		<Container>
			<HeaderPage
				title="Lotes de Livros"
				subtitle="Rastreamento e distribuição de lotes"
				icon={<FiPackage size={28} />}
			/>

			{/* Actions */}
			<div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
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
				<Button
					onClick={() => setIsModalOpen(true)}
					icon={<FiPlus size={20} />}
				>
					Novo Lote (Batch)
				</Button>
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
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Ministério</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Qtd. Total</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Estado</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Ações</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-200">
							{isLoading ? (
								<tr>
									<td colSpan={8} className="px-6 py-8 text-center text-gray-500">
										<div className="flex justify-center items-center gap-2">
											<FiLoader className="animate-spin" /> Carregando...
										</div>
									</td>
								</tr>
							) : lots.length === 0 ? (
								<tr>
									<td colSpan={8} className="px-6 py-8 text-center text-gray-500">
										Nenhum lote encontrado.
									</td>
								</tr>
							) : (
								lots.map((lot) => (
									<tr
										key={lot.id}
										className="hover:bg-gray-50 transition-colors cursor-pointer"
										onClick={() => navigate(`/ministry/lots/${lot.id}`)}
									>
										<td className="px-6 py-4 text-sm font-medium text-gray-900">{lot.code}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{lot.discipline?.name || "N/A"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{lot.schoolClass?.name || "N/A"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">
											<div className="flex flex-col text-xs space-y-1">
												{(lot.distribution as any)?.locations
													?.filter((loc: any) => loc.institutionType !== 'MINISTRY')
													.slice(0, 2)
													.map((loc: any, idx: number) => (
														<span key={idx}>
															{loc.institutionName}: {loc.quantity.toLocaleString()}
														</span>
													))}
												{(lot.distribution as any)?.locations?.filter((loc: any) => loc.institutionType !== 'MINISTRY').length > 2 && (
													<span className="text-blue-600">
														+{(lot.distribution as any)?.locations.filter((loc: any) => loc.institutionType !== 'MINISTRY').length - 2} locais
													</span>
												)}
												{(!(lot.distribution as any)?.locations || (lot.distribution as any).locations.filter((loc: any) => loc.institutionType !== 'MINISTRY').length === 0) && (
													<span className="text-gray-400">Sem distribuição</span>
												)}
											</div>
										</td>
										<td className="px-6 py-4 text-sm font-bold text-blue-900 text-right">
											{(lot.distribution as any)?.locations?.find((l: any) => l.institutionType === 'MINISTRY')?.quantity.toLocaleString() || 0}
										</td>
										<td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">{lot.quantity.toLocaleString()}</td>
										<td className="px-6 py-4 text-center">
											{getStatusLabel(lot.status)}
										</td>
										<td className="px-6 py-4 text-center">
											{((lot.distribution as any)?.locations?.find((l: any) => l.institutionType === 'MINISTRY')?.quantity || 0) > 0 && (
												<button
													onClick={(e) => handleOpenSendModal(lot, e)}
													className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
													title="Enviar para Província"
												>
													<FiSend size={18} />
												</button>
											)}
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

			{/* Batch Creation Modal */}
			{
				isModalOpen && (
					<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
						<div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 my-8">
							<h2 className="text-xl font-bold text-gray-900 mb-2">Cadastrar Lotes (Batch)</h2>
							<p className="text-sm text-gray-500 mb-6">Crie múltiplos lotes de uma só vez selecionando disciplinas e classes.</p>

							<form onSubmit={handleCreateBatch} className="space-y-6">

								<div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 border border-blue-200">
									<strong>ℹ️ Nova lógica:</strong> Lotes são criados no estoque do Ministério. Para distribuir às províncias, use a página de <strong>Movimentações</strong>.
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									{/* Disciplines Checklist */}
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-2">Disciplinas (Checklist)</label>
										<div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
											{disciplinesQuery.isLoading ? (
												<div className="text-sm text-gray-500 flex items-center gap-2">
													<FiLoader className="animate-spin" /> Carregando disciplinas...
												</div>
											) : disciplinesQuery.isError ? (
												<div className="text-sm text-red-500">
													Erro ao carregar disciplinas: {String(disciplinesQuery.error)}
												</div>
											) : disciplinesList.length === 0 ? (
												<div className="text-sm text-gray-500">
													Nenhuma disciplina ativa encontrada. Cadastre disciplinas primeiro.
												</div>
											) : (
												disciplinesList.map(item => (
													<label key={item.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
														<input
															type="checkbox"
															className="rounded text-[#A49788] focus:ring-[#A49788]"
															checked={selectedDisciplines.includes(item.id)}
															onChange={() => toggleSelection(item.id, selectedDisciplines, setSelectedDisciplines)}
														/>
														<span className="text-sm text-gray-700">{item.name}</span>
													</label>
												))
											)}
										</div>
										<div className="mt-1 text-xs text-gray-500">
											{disciplinesList.length} disponíveis, {selectedDisciplines.length} selecionadas
										</div>
									</div>

									{/* Classes Checklist */}
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-2">Classes (Checklist)</label>
										<div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
											{classesQuery.isLoading ? (
												<div className="text-sm text-gray-500 flex items-center gap-2">
													<FiLoader className="animate-spin" /> Carregando classes...
												</div>
											) : classesQuery.isError ? (
												<div className="text-sm text-red-500">
													Erro ao carregar classes: {String(classesQuery.error)}
												</div>
											) : classesList.length === 0 ? (
												<div className="text-sm text-gray-500">
													Nenhuma classe ativa encontrada. Cadastre classes primeiro.
												</div>
											) : (
												classesList.map(item => (
													<label key={item.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
														<input
															type="checkbox"
															className="rounded text-[#A49788] focus:ring-[#A49788]"
															checked={selectedClasses.includes(item.id)}
															onChange={() => toggleSelection(item.id, selectedClasses, setSelectedClasses)}
														/>
														<span className="text-sm text-gray-700">{item.name}</span>
													</label>
												))
											)}
										</div>
										<div className="mt-1 text-xs text-gray-500">
											{classesList.length} disponíveis, {selectedClasses.length} selecionadas
										</div>
									</div>
								</div>

								{/* Quantity */}
								<div className="md:w-1/3">
									<Input
										label="Quantidade por Lote"
										type="number"
										placeholder="Ex: 5000"
										value={quantity}
										onChange={(e) => setQuantity(e.target.value)}
										required
										fullWidth
									/>
								</div>

								<div className="pt-4 border-t border-gray-200">
									<p className="text-sm text-gray-600 mb-4">
										Resumo: Será criado um total de <strong>{selectedDisciplines.length * selectedClasses.length}</strong> lotes
										com <strong>{quantity || 0}</strong> livros cada.
									</p>
									<div className="flex justify-end gap-3">
										<Button
											type="button"
											variant="outline"
											onClick={() => setIsModalOpen(false)}
										>
											Cancelar
										</Button>
										<Button type="submit" disabled={isCreatingBatch}>
											{isCreatingBatch ? "Criando..." : "Confirmar Criação"}
										</Button>
									</div>
								</div>
							</form>
						</div>
					</div>
				)
			}

			<Modal
				isOpen={isSendModalOpen}
				onClose={() => setIsSendModalOpen(false)}
				title="Enviar Lote para Província"
				size="lg"
			>
				<form onSubmit={handleSendLotDirect} className="space-y-4">
					<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
						<p className="text-sm text-blue-900 font-medium mb-1">
							📦 Lote: {selectedLot?.code}
						</p>
						<p className="text-sm text-blue-700">
							{selectedLot?.discipline?.name} - {selectedLot?.schoolClass?.name}
						</p>
						<p className="text-sm text-blue-700 mt-1">
							<strong>Quantidade no Ministério (Disponível):</strong> {
								(selectedLot?.distribution as any)?.locations?.find((l: any) => l.institutionType === 'MINISTRY')?.quantity.toLocaleString() || 0
							} livros
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="md:col-span-1">
							<label className="block text-sm font-medium text-gray-700 mb-1">Destino (Província)</label>
							<select
								value={destinationId}
								onChange={(e) => setDestinationId(e.target.value)}
								required
								className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A49788] focus:border-transparent"
							>
								<option value="">Selecione a província</option>
								{institutionOptions.map(opt => (
									<option key={opt.value} value={opt.value}>{opt.label}</option>
								))}
							</select>
						</div>

						<Input
							label="Quantidade a Enviar"
							type="number"
							placeholder={`Máximo: ${(selectedLot?.distribution as any)?.locations?.find((l: any) => l.institutionType === 'MINISTRY')?.quantity || 0}`}
							value={sendQuantity}
							onChange={(e) => setSendQuantity(e.target.value)}
							required
							fullWidth
							min="1"
							max={(selectedLot?.distribution as any)?.locations?.find((l: any) => l.institutionType === 'MINISTRY')?.quantity || 0}
						/>
					</div>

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

					<p className="text-sm text-gray-600 font-medium pt-2">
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

					<div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
						<Button
							type="button"
							onClick={() => setIsSendModalOpen(false)}
							variant="outline"
							disabled={isSending}
						>
							Cancelar
						</Button>
						<Button
							type="submit"
							icon={<FiSend size={18} />}
							disabled={isSending}
							className="bg-[#A49788] hover:bg-[#8B7E6F] text-white"
						>
							{isSending ? "Enviando..." : "Confirmar Envio"}
						</Button>
					</div>
				</form>
			</Modal>
		</Container >
	);
}
