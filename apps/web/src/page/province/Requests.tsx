import { useState } from "react";
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Modal from "../../components/common/Modal";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineClipboardDocumentCheck,
	HiOutlineCheck,
	HiOutlineXMark,
	HiOutlineArrowUpTray,
	HiOutlineExclamationCircle,
	HiOutlinePlus,
	HiOutlineBookOpen,
	HiOutlineAcademicCap,
	HiOutlineHashtag,
	HiOutlineTruck,
	HiOutlineCalendarDays,
	HiOutlineUser
} from "react-icons/hi2";
import { toastSuccess, toastError } from "../../utils/toast.utils";
import { useProvinceRequests, useUpdateProvinceRequestStatus, useCreateProvinceRequest } from "../../hooks/province/useProvinceRequests";
import { useActiveDisciplines, useActiveSchoolClasses } from "../../hooks/ministry/useCatalog";

interface StockInsufficientResponse {
	stockInsufficient: boolean;
	quantityAvailable: number;
	quantityRequested: number;
	message: string;
}

export default function Requests() {
	const { data: requests, isLoading, isError } = useProvinceRequests();
	const updateStatusMutation = useUpdateProvinceRequestStatus();
	const createRequestMutation = useCreateProvinceRequest();

	const { data: disciplines } = useActiveDisciplines();
	const { data: classes } = useActiveSchoolClasses();

	const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
	const [isDenyModalOpen, setIsDenyModalOpen] = useState(false);
	const [isShipmentModalOpen, setIsShipmentModalOpen] = useState(false);
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
	const [selectedRequestData, setSelectedRequestData] = useState<any>(null);
	const [denialReason, setDenialReason] = useState('');

	const [shipmentData, setShipmentData] = useState({
		departureDate: "",
		expectedArrival: "",
		driverName: "",
		vehicleModel: "",
		vehiclePlate: "",
		justification: "Atendimento imediato após aprovação de pedido"
	});

	const [newRequestData, setNewRequestData] = useState({
		disciplineId: '',
		classId: '',
		quantity: 1
	});

	const handleAction = async (id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', request?: any) => {
		try {
			if (action === 'DENY') {
				setSelectedRequestId(id);
				setIsDenyModalOpen(true);
				return;
			}

			if (action === 'APPROVE') {
				setSelectedRequestId(id);
				setSelectedRequestData(request);
				// Reset shipment data with possible defaults
				setShipmentData({
					departureDate: new Date().toISOString().slice(0, 16),
					expectedArrival: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
					driverName: "",
					vehicleModel: "",
					vehiclePlate: "",
					justification: "Atendimento imediato após aprovação de pedido"
				});
				setIsShipmentModalOpen(true);
				return;
			}

			await processAction(id, action);
		} catch (error: any) {
			toastError(error.response?.data?.message || error.message || 'Erro ao atualizar o pedido.');
		}
	};

	const processAction = async (id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', extraData?: any) => {
		const result = await updateStatusMutation.mutateAsync({
			id,
			action,
			...extraData
		});

		// Tratar resposta de stock insuficiente
		if (result && typeof result === 'object' && 'stockInsufficient' in result && result.stockInsufficient) {
			const stockResult = result as StockInsufficientResponse;
			toastError(`Stock insuficiente. Disponível: ${stockResult.quantityAvailable}, Solicitado: ${stockResult.quantityRequested}. Considere escalonar para o Ministério.`);
			return;
		}

		if (action === 'APPROVE') toastSuccess('Pedido aceite com sucesso! Lote(s) enviado(s).');
		else if (action === 'ESCALATE') toastSuccess('Pedido escalonado ao Ministério com sucesso!');
		else toastSuccess('Pedido negado com sucesso!');

		if (action === 'APPROVE') setIsShipmentModalOpen(false);
		if (action === 'DENY') setIsDenyModalOpen(false);
	};

	const handleDenySubmit = async () => {
		if (!denialReason.trim()) {
			toastError('Por favor, informe o motivo da recusa.');
			return;
		}

		if (!selectedRequestId) return;

		try {
			await processAction(selectedRequestId, 'DENY', { denialReason });
			setIsDenyModalOpen(false);
			setDenialReason('');
			setSelectedRequestId(null);
		} catch (error: any) {
			toastError(error.response?.data?.message || error.message || 'Erro ao recusar o pedido.');
		}
	};

	const handleShipmentSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedRequestId) return;

		if (!shipmentData.departureDate || !shipmentData.expectedArrival) {
			toastError('Por favor, preencha as datas de saída e chegada.');
			return;
		}

		try {
			await processAction(selectedRequestId, 'APPROVE', shipmentData);
		} catch (error: any) {
			toastError(error.response?.data?.message || error.message || 'Erro ao aprovar o pedido.');
		}
	};

	const handleCreateSubmit = async () => {
		if (!newRequestData.disciplineId || !newRequestData.classId || newRequestData.quantity <= 0) {
			toastError('Por favor, preencha todos os campos corretamente.');
			return;
		}

		try {
			await createRequestMutation.mutateAsync(newRequestData);
			toastSuccess('Pedido enviado ao Ministério com sucesso!');
			setIsCreateModalOpen(false);
			setNewRequestData({ disciplineId: '', classId: '', quantity: 1 });
		} catch (error: any) {
			toastError(error.response?.data?.message || error.message || 'Erro ao criar pedido.');
		}
	};

	const handleDenyModalClose = () => {
		setIsDenyModalOpen(false);
		setDenialReason('');
		setSelectedRequestId(null);
	};

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Pedidos dos Municípios"
					subtitle="Gerencie as solicitações vindas dos municípios"
					breadcrumbs={[{ label: "Província" }, { label: "Pedidos" }]}
					icon={<HiOutlineClipboardDocumentCheck size={24} />}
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
					title="Pedidos dos Municípios"
					subtitle="Gerencie as solicitações vindas dos municípios"
					breadcrumbs={[{ label: "Província" }, { label: "Pedidos" }]}
					icon={<HiOutlineClipboardDocumentCheck size={24} />}
				/>
				<div className="flex flex-col items-center justify-center h-64 text-red-600">
					<HiOutlineExclamationCircle size={48} className="mb-2" />
					<p>Erro ao carregar os pedidos. Tente novamente.</p>
				</div>
			</Container>
		);
	}

	const getStatusBadge = (status: string) => {
		switch (status.toLowerCase()) {
			case "accepted":
			case "completed":
				return "bg-green-100 text-green-800";
			case "pending":
				return "bg-yellow-100 text-yellow-800";
			case "escalated":
				return "bg-orange-100 text-orange-800";
			case "denied":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		switch (status.toLowerCase()) {
			case "accepted": return "Aceite";
			case "completed": return "Concluído";
			case "pending": return "Pendente";
			case "escalated": return "Escalonado";
			case "denied": return "Negado";
			default: return status;
		}
	};

	const filteredRequests = (requests as any[])?.filter(req => {
		if (activeTab === 'incoming') return (req as any).origin === 'incoming';
		return (req as any).origin === 'outgoing';
	}) || [];

	return (
		<Container>
			<HeaderPage
				title="Gestão de Pedidos"
				subtitle="Gerencie pedidos recebidos dos municípios e enviados ao ministério"
				breadcrumbs={[{ label: "Província" }, { label: "Pedidos" }]}
				icon={<HiOutlineClipboardDocumentCheck size={24} />}
				actions={
					activeTab === 'outgoing' && (
						<Button
							onClick={() => setIsCreateModalOpen(true)}
							icon={<HiOutlinePlus size={20} />}
							className="bg-[#163F5E] hover:bg-[#0f2e46] text-white border-none shadow-md transition-all hover:scale-105"
						>
							Novo Pedido ao Ministério
						</Button>
					)
				}
			/>

			<div className="mb-6 flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
				<button
					onClick={() => setActiveTab('incoming')}
					className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'incoming'
						? 'bg-white text-[#163F5E] shadow-sm'
						: 'text-gray-500 hover:text-gray-700'
						}`}
				>
					Pedidos dos Municípios
				</button>
				<button
					onClick={() => setActiveTab('outgoing')}
					className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'outgoing'
						? 'bg-white text-[#163F5E] shadow-sm'
						: 'text-gray-500 hover:text-gray-700'
						}`}
				>
					Meus Pedidos ao Ministério
				</button>
			</div>

			<Card padding="none">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
								<th className="px-6 py-4">ID do Pedido</th>
								<th className="px-6 py-4">{activeTab === 'incoming' ? "Município" : "Destino"}</th>
								<th className="px-6 py-4">Data</th>
								<th className="px-6 py-4">Itens Solicitados</th>
								<th className="px-6 py-4">{activeTab === 'incoming' ? "Stock Provincial" : "Ação"}</th>
								<th className="px-6 py-4">Estado</th>
								<th className="px-6 py-4 text-right">Ações</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-100">
							{filteredRequests?.map((request: any) => (
								<tr key={request.id} className="hover:bg-gray-50 transition-colors">
									<td className="px-6 py-4 text-sm font-medium text-gray-900">
										{request.id.substring(0, 8)}...
									</td>
									<td className="px-6 py-4 text-sm text-gray-700">
										{request.municipality}
									</td>
									<td className="px-6 py-4 text-sm text-gray-500">
										{request.date}
									</td>
									<td className="px-6 py-4 text-sm text-gray-700">
										{request.items}
									</td>
									<td className="px-6 py-4">
										{activeTab === 'incoming' ? (
											request.status === "pending" ? (
												<span
													className={`text-xs font-medium px-2 py-1 rounded-full ${request.availability === "available"
														? "bg-green-100 text-green-800"
														: request.availability === "low"
															? "bg-yellow-100 text-yellow-800"
															: "bg-red-100 text-red-800"
														}`}
												>
													{request.availability === "available"
														? "Disponível"
														: request.availability === "low"
															? "Baixo"
															: "Indisponível"}
												</span>
											) : (
												<span className="text-gray-400 text-xs">-</span>
											)
										) : (
											<span className="text-gray-500 text-xs italic">Verificar Rastreamento</span>
										)}
									</td>
									<td className="px-6 py-4">
										<span
											className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(request.status)}`}
										>
											{getStatusLabel(request.status)}
										</span>
									</td>
									<td className="px-6 py-4 text-right">
										{request.origin === 'incoming' && request.status === "pending" && (
											<div className="flex items-center justify-end gap-2">
												{request.availability === "available" ? (
													<Button
														size="sm"
														onClick={() => handleAction(request.id, 'APPROVE', request)}
														icon={<HiOutlineCheck size={18} />}
														title="Aceitar Pedido"
														className="bg-[#163F5E] hover:bg-[#0f2e46] text-white border-none"
														disabled={updateStatusMutation.isPending}
													>
														{updateStatusMutation.isPending ? 'A processar...' : 'Atender'}
													</Button>
												) : (
													<Button
														size="sm"
														onClick={() => handleAction(request.id, 'ESCALATE')}
														icon={<HiOutlineArrowUpTray size={18} />}
														title="Escalonar ao Ministério"
														className="bg-orange-500 hover:bg-orange-600 text-white border-none"
														disabled={updateStatusMutation.isPending}
													>
														{updateStatusMutation.isPending ? 'A processar...' : 'Escalonar'}
													</Button>
												)}
												<Button
													variant="outline"
													size="sm"
													onClick={() => handleAction(request.id, 'DENY')}
													icon={<HiOutlineXMark size={18} />}
													title="Negar"
													className="border-0! text-red-600! hover:bg-red-50!"
													disabled={updateStatusMutation.isPending}
												>
													{""}
												</Button>
											</div>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</Card>

			{/* Modal de Envio (Shipment) */}
			<Modal
				isOpen={isShipmentModalOpen}
				onClose={() => setIsShipmentModalOpen(false)}
				title="Confirmar Envio para Município"
				size="lg"
			>
				<form onSubmit={handleShipmentSubmit} className="space-y-4 pt-2">
					<div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
						<div className="flex items-center gap-2 text-emerald-800 font-bold mb-1">
							<HiOutlineTruck className="text-emerald-600" size={20} /> Pedido Aceite: {selectedRequestData?.items}
						</div>
						<p className="text-sm text-emerald-700">
							Destino: <strong>{selectedRequestData?.municipality}</strong>
						</p>
						<p className="text-xs text-emerald-600 mt-2 italic">
							O pedido foi validado com o stock provincial. Preencha os dados logísticos abaixo para iniciar o transporte.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-1">
							<label className="text-xs font-semibold text-gray-500 uppercase">Data de Saída</label>
							<div className="relative">
								<HiOutlineCalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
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
								<HiOutlineCalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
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
							<HiOutlineTruck size={20} /> Informações de Transporte <span className="text-[10px] text-gray-400 uppercase tracking-widest">(Opcional)</span>
						</p>

						<div className="relative">
							<HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
							<input
								placeholder="Nome do Motorista"
								className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
								value={shipmentData.driverName}
								onChange={(e) => setShipmentData({ ...shipmentData, driverName: e.target.value })}
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="relative">
								<HiOutlineTruck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
								<input
									placeholder="Modelo do Veículo"
									className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#163F5E] focus:border-transparent transition-all bg-gray-50"
									value={shipmentData.vehicleModel}
									onChange={(e) => setShipmentData({ ...shipmentData, vehicleModel: e.target.value })}
								/>
							</div>
							<div className="relative">
								<HiOutlineTruck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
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
							onClick={() => setIsShipmentModalOpen(false)}
							className="px-6 rounded-xl"
							disabled={updateStatusMutation.isPending}
						>
							Cancelar
						</Button>
						<Button
							type="submit"
							icon={<HiOutlineCheck size={18} />}
							className="bg-[#163F5E] hover:bg-[#0f2e46] text-white px-8 rounded-xl border-none shadow-lg active:scale-95 transition-all"
							disabled={updateStatusMutation.isPending}
						>
							{updateStatusMutation.isPending ? "A processar..." : "Confirmar Envio Logístico"}
						</Button>
					</div>
				</form>
			</Modal>

			{/* Modal de Recusa */}
			<Modal
				isOpen={isDenyModalOpen}
				onClose={handleDenyModalClose}
				title="Recusar Pedido"
				size="md"
			>
				...
				<div className="space-y-4">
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
							className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
						/>
					</div>

					<div className="flex justify-end gap-3 pt-2">
						<Button
							variant="outline"
							onClick={handleDenyModalClose}
							className="px-4"
						>
							Cancelar
						</Button>
						<Button
							onClick={handleDenySubmit}
							className="bg-red-600 hover:bg-red-700 text-white px-4"
							disabled={!denialReason.trim() || updateStatusMutation.isPending}
						>
							{updateStatusMutation.isPending ? 'A recusar...' : 'Confirmar Recusa'}
						</Button>
					</div>
				</div>
			</Modal>

			{/* Modal de Novo Pedido ao Ministério */}
			<Modal
				isOpen={isCreateModalOpen}
				onClose={() => setIsCreateModalOpen(false)}
				title="Novo Pedido de Material ao Ministério"
				size="md"
			>
				<div className="space-y-6 pt-2">
					<div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-6">
						<p className="text-sm text-blue-700 leading-relaxed">
							Utilize este formulário para solicitar material diretamente ao Ministério da Educação.
							O seu pedido será avaliado conforme a disponibilidade central.
						</p>
					</div>

					<div className="grid grid-cols-1 gap-5">
						<div className="space-y-2">
							<label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
								<HiOutlineBookOpen className="text-[#163F5E]" size={18} />
								Disciplina Académica
							</label>
							<div className="relative group">
								<select
									className="w-full h-11 px-4 rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-[#163F5E]/20 focus:border-[#163F5E] transition-all appearance-none cursor-pointer"
									value={newRequestData.disciplineId}
									onChange={(e) => setNewRequestData({ ...newRequestData, disciplineId: e.target.value })}
								>
									<option value="">Selecione a disciplina...</option>
									{disciplines?.map((d) => (
										<option key={d.id} value={d.id}>{d.name}</option>
									))}
								</select>
								<div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400 group-hover:text-gray-600 transition-colors">
									<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
									</svg>
								</div>
							</div>
						</div>

						<div className="space-y-2">
							<label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
								<HiOutlineAcademicCap className="text-[#163F5E]" size={18} />
								Classe / Nível
							</label>
							<div className="relative group">
								<select
									className="w-full h-11 px-4 rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-[#163F5E]/20 focus:border-[#163F5E] transition-all appearance-none cursor-pointer"
									value={newRequestData.classId}
									onChange={(e) => setNewRequestData({ ...newRequestData, classId: e.target.value })}
								>
									<option value="">Selecione a classe...</option>
									{classes?.map((c) => (
										<option key={c.id} value={c.id}>{c.name}</option>
									))}
								</select>
								<div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400 group-hover:text-gray-600 transition-colors">
									<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
									</svg>
								</div>
							</div>
						</div>

						<div className="space-y-2">
							<label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
								<HiOutlineHashtag className="text-[#163F5E]" size={18} />
								Quantidade Solicitada
							</label>
							<div className="relative">
								<input
									type="number"
									min="1"
									className="w-full h-11 px-4 rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-[#163F5E]/20 focus:border-[#163F5E] transition-all"
									value={newRequestData.quantity}
									onChange={(e) => setNewRequestData({ ...newRequestData, quantity: parseInt(e.target.value) || 0 })}
									placeholder="Ex: 500"
								/>
								<div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
									<span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Unidades</span>
								</div>
							</div>
							{newRequestData.quantity > 0 && newRequestData.quantity < 10 && (
								<p className="text-[11px] text-amber-600 flex items-center gap-1 font-medium mt-1">
									<HiOutlineExclamationCircle size={14} />
									Quantidades baixas podem ser atendidas via stock local.
								</p>
							)}
						</div>
					</div>

					<div className="flex justify-end gap-3 pt-8 border-t border-gray-100">
						<Button
							variant="outline"
							onClick={() => setIsCreateModalOpen(false)}
							className="px-6 border-gray-200 hover:bg-gray-50 rounded-xl"
						>
							Cancelar
						</Button>
						<Button
							onClick={handleCreateSubmit}
							disabled={createRequestMutation.isPending || !newRequestData.disciplineId || !newRequestData.classId || newRequestData.quantity <= 0}
							className="bg-[#163F5E] hover:bg-[#0f2e46] text-white border-none shadow-lg px-8 rounded-xl transition-all active:scale-95 disabled:opacity-50"
						>
							{createRequestMutation.isPending ? (
								<div className="flex items-center gap-2">
									<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
									<span>A enviar...</span>
								</div>
							) : (
								'Submeter Pedido'
							)}
						</Button>
					</div>
				</div>
			</Modal>
		</Container>
	);
}
