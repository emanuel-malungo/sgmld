import { useState } from "react";
import HeaderPage from "../../components/common/HeaderPage";
import Table from "../../components/common/Table";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Modal from "../../components/common/Modal";
import Container from "../../components/layout/municipality/Container";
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
	HiOutlineUser,
	HiOutlinePaperAirplane
} from "react-icons/hi2";
import { toastSuccess, toastError } from "../../utils/toast.utils";
import { useMunicipalityRequests, useUpdateMunicipalityRequestStatus, useCreateMunicipalityRequest } from "../../hooks/municipality/useMunicipalityRequests";
import { useActiveDisciplines, useActiveSchoolClasses } from "../../hooks/ministry/useCatalog";

interface RequestRow {
	id: string;
	school: string;
	date: string;
	items: string;
	availability: string;
	status: string;
	origin: 'incoming' | 'outgoing';
}

interface StockInsufficientResponse {
	stockInsufficient: boolean;
	quantityAvailable: number;
	quantityRequested: number;
	message: string;
}

export default function Requests() {
	const { data: requests, isLoading, isError } = useMunicipalityRequests();
	const updateStatusMutation = useUpdateMunicipalityRequestStatus();
	const createRequestMutation = useCreateMunicipalityRequest();

	const { data: disciplines } = useActiveDisciplines();
	const { data: classes } = useActiveSchoolClasses();

	const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
	const [denialReason, setDenialReason] = useState('');

	const [newRequestData, setNewRequestData] = useState({
		disciplineId: '',
		classId: '',
		quantity: 1
	});

	// Logística / Envio
	const [isShipmentModalOpen, setIsShipmentModalOpen] = useState(false);
	const [selectedRequestData, setSelectedRequestData] = useState<any>(null);
	const [shipmentData, setShipmentData] = useState({
		departureDate: new Date().toISOString().slice(0, 16),
		expectedArrival: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
		driverName: "",
		vehicleModel: "",
		vehiclePlate: "",
		justification: "Atendimento imediato após aprovação de pedido"
	});

	const handleAction = async (id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', requestInfo?: any) => {
		try {
			if (action === 'DENY') {
				setSelectedRequestId(id);
				setIsModalOpen(true);
				return;
			}

			if (action === 'APPROVE') {
				setSelectedRequestId(id);
				setSelectedRequestData(requestInfo);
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

	const handleCreateSubmit = async () => {
		if (!newRequestData.disciplineId || !newRequestData.classId || newRequestData.quantity <= 0) {
			toastError('Por favor, preencha todos os campos corretamente.');
			return;
		}

		try {
			await createRequestMutation.mutateAsync(newRequestData);
			toastSuccess('Pedido enviado à Província com sucesso!');
			setIsCreateModalOpen(false);
			setNewRequestData({ disciplineId: '', classId: '', quantity: 1 });
		} catch (error: any) {
			toastError(error.response?.data?.message || error.message || 'Erro ao criar pedido.');
		}
	};

	const processAction = async (id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', extraData?: any) => {
		try {
			const result = await updateStatusMutation.mutateAsync({
				id,
				action,
				...extraData
			});

			// Tratar resposta de stock insuficiente
			if (result && typeof result === 'object' && 'stockInsufficient' in result && result.stockInsufficient) {
				const stockResult = result as StockInsufficientResponse;
				toastError(`Stock insuficiente. Disponível: ${stockResult.quantityAvailable}, Solicitado: ${stockResult.quantityRequested}. Considere escalonar para a Província.`);
				return;
			}

			if (action === 'APPROVE') toastSuccess('Pedido aceite com sucesso! Lotes enviados e escola notificada.');
			else if (action === 'ESCALATE') toastSuccess('Pedido escalonado à Província com sucesso!');
			else toastSuccess('Pedido negado com sucesso!');

			if (action === 'APPROVE') setIsShipmentModalOpen(false);
		} catch (error: any) {
			toastError(error.response?.data?.message || error.message || 'Erro ao processar pedido.');
		}
	};

	const handleDenySubmit = async () => {
		if (!denialReason.trim()) {
			toastError('Por favor, informe o motivo da recusa.');
			return;
		}

		if (!selectedRequestId) return;

		try {
			await processAction(selectedRequestId, 'DENY', { denialReason });
			setIsModalOpen(false);
			setDenialReason('');
			setSelectedRequestId(null);
		} catch (error) {
			const message = error && typeof error === 'object' && 'response' in error && error.response &&
				typeof error.response === 'object' && 'data' in error.response &&
				error.response.data && typeof error.response.data === 'object' &&
				'message' in error.response.data ? String(error.response.data.message) :
				error && typeof error === 'object' && 'message' in error ? String(error.message) :
					'Erro ao recusar o pedido.';
			toastError(message);
		}
	};

	const handleModalClose = () => {
		setIsModalOpen(false);
		setDenialReason('');
		setSelectedRequestId(null);
	};

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Pedidos das Escolas"
					subtitle="Gerencie e atenda às solicitações das escolas"
					breadcrumbs={[{ label: "Município" }, { label: "Pedidos" }]}
					icon={<HiOutlineClipboardDocumentCheck size={24} />}
				/>
				<div className="flex justify-center items-center h-64">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#689B93]"></div>
				</div>
			</Container>
		);
	}

	if (isError) {
		return (
			<Container>
				<HeaderPage
					title="Pedidos das Escolas"
					subtitle="Gerencie e atenda às solicitações das escolas"
					breadcrumbs={[{ label: "Município" }, { label: "Pedidos" }]}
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
		switch (status) {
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
		switch (status) {
			case "accepted": return "Aceite";
			case "completed": return "Concluído";
			case "pending": return "Pendente";
			case "escalated": return "Escalonado";
			case "denied": return "Negado";
			default: return status;
		}
	};

	const columns = [
		{
			header: "ID do Pedido",
			accessor: "id",
			render: (value: string) => value.substring(0, 8) + "..."
		},
		{
			header: activeTab === 'incoming' ? "Escola" : "Destino",
			accessor: "school"
		},
		{ header: "Data", accessor: "date" },
		{ header: "Itens Solicitados", accessor: "items" },
		{
			header: activeTab === 'incoming' ? "Stock Municipal" : "Ação",
			accessor: "availability",
			render: (value: string, row: RequestRow) => (
				activeTab === 'incoming' ? (
					row.status === "pending" ? (
						<span
							className={`text-xs font-medium px-2 py-1 rounded-full ${value === "available"
								? "bg-green-100 text-green-800"
								: "bg-red-100 text-red-800"
								}`}
						>
							{value === "available" ? "Disponível" : "Indisponível"}
						</span>
					) : (
						<span className="text-gray-400 text-xs">-</span>
					)
				) : (
					<span className="text-gray-500 text-xs italic">Verificar Rastreamento</span>
				)
			)
		},
		{
			header: "Estado",
			accessor: "status",
			render: (value: string) => (
				<span
					className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(value)}`}
				>
					{getStatusLabel(value)}
				</span>
			)
		},
		{
			header: "Ações",
			accessor: "actions",
			render: (_value: string, request: RequestRow) => (
				request.origin === 'incoming' && request.status === "pending" && (
					<div className="flex items-center justify-end gap-2">
						{request.availability === "available" ? (
							<Button
								size="sm"
								onClick={() => handleAction(request.id, 'APPROVE', request)}
								icon={<HiOutlineCheck size={18} />}
								title="Atender Pedido"
								className="bg-[#689B93] hover:bg-[#55827b] text-white border-none shadow-sm flex items-center gap-1.5"
								disabled={updateStatusMutation.isPending}
							>
								{updateStatusMutation.isPending ? 'A processar...' : 'Atender'}
							</Button>
						) : (
							<Button
								size="sm"
								onClick={() => handleAction(request.id, 'ESCALATE')}
								icon={<HiOutlineArrowUpTray size={18} />}
								title="Escalonar à Província"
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
				)
			)
		}
	];

	const filteredRequests = requests?.filter(req => req.origin === activeTab) || [];

	return (
		<Container>
			<HeaderPage
				title="Gestão de Pedidos"
				subtitle="Gerencie pedidos recebidos e enviados"
				breadcrumbs={[{ label: "Município" }, { label: "Pedidos" }]}
				icon={<HiOutlineClipboardDocumentCheck size={24} />}
				actions={
					activeTab === 'outgoing' && (
						<Button
							onClick={() => setIsCreateModalOpen(true)}
							icon={<HiOutlinePlus size={20} />}
							className="bg-[#689B93] hover:bg-[#55827b] text-white border-none shadow-md transition-all hover:scale-105"
						>
							Novo Pedido à Província
						</Button>
					)
				}
			/>

			<div className="mb-6 flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
				<button
					onClick={() => setActiveTab('incoming')}
					className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'incoming'
						? 'bg-white text-[#689B93] shadow-sm'
						: 'text-gray-500 hover:text-gray-700'
						}`}
				>
					Pedidos das Escolas
				</button>
				<button
					onClick={() => setActiveTab('outgoing')}
					className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'outgoing'
						? 'bg-white text-[#689B93] shadow-sm'
						: 'text-gray-500 hover:text-gray-700'
						}`}
				>
					Meus Pedidos à Província
				</button>
			</div>

			<Card padding="none">
				<Table
					columns={columns}
					data={filteredRequests}
					emptyMessage={activeTab === 'incoming' ? "Nenhum pedido de escola encontrado." : "Você ainda não fez nenhum pedido à província."}
				/>
			</Card>

			{/* Modal de Recusa */}
			<Modal
				isOpen={isModalOpen}
				onClose={handleModalClose}
				title="Recusar Pedido"
				size="md"
			>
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
							onClick={handleModalClose}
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

			{/* Modal de Novo Pedido à Província */}
			<Modal
				isOpen={isCreateModalOpen}
				onClose={() => setIsCreateModalOpen(false)}
				title="Novo Pedido de Material à Província"
				size="md"
			>
				<div className="space-y-6 pt-2">
					<div className="bg-[#689B93]/10 p-4 rounded-xl border border-[#689B93]/20 mb-6">
						<p className="text-sm text-[#55827b] leading-relaxed">
							Utilize este formulário para solicitar material diretamente à Delegação Provincial.
							O seu pedido será avaliado conforme a disponibilidade provincial.
						</p>
					</div>

					<div className="grid grid-cols-1 gap-5">
						<div className="space-y-2">
							<label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
								<HiOutlineBookOpen className="text-[#689B93]" size={18} />
								Disciplina Académica
							</label>
							<div className="relative group">
								<select
									className="w-full h-11 px-4 rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all appearance-none cursor-pointer"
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
								<HiOutlineAcademicCap className="text-[#689B93]" size={18} />
								Classe / Nível
							</label>
							<div className="relative group">
								<select
									className="w-full h-11 px-4 rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all appearance-none cursor-pointer"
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
								<HiOutlineHashtag className="text-[#689B93]" size={18} />
								Quantidade Solicitada
							</label>
							<div className="relative">
								<input
									type="number"
									min="1"
									className="w-full h-11 px-4 rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all"
									value={newRequestData.quantity}
									onChange={(e) => setNewRequestData({ ...newRequestData, quantity: parseInt(e.target.value) || 0 })}
									placeholder="Ex: 500"
								/>
								<div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
									<span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Unidades</span>
								</div>
							</div>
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
							className="bg-[#689B93] hover:bg-[#55827b] text-white border-none shadow-lg px-8 rounded-xl transition-all active:scale-95 disabled:opacity-50"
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

			{/* Modal de Envio (Logística) */}
			<Modal
				isOpen={isShipmentModalOpen}
				onClose={() => setIsShipmentModalOpen(false)}
				title="Confirmar Envio e Detalhes Logísticos"
				size="lg"
			>
				<div className="space-y-6">
					<div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-xl">
						<div className="flex">
							<div className="flex-shrink-0">
								<HiOutlineTruck className="h-5 w-5 text-blue-400" />
							</div>
							<div className="ml-3">
								<p className="text-sm text-blue-700">
									Você está prestes a aprovar o pedido da escola <strong>{selectedRequestData?.school}</strong>.
									Por favor, preencha os detalhes do transporte para que a escola possa rastrear.
								</p>
							</div>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<h4 className="text-sm font-bold text-gray-900 border-b pb-1 flex items-center gap-2 uppercase tracking-wider">
								<HiOutlineCalendarDays className="text-[#689B93]" /> Cronograma
							</h4>

							<div className="space-y-2">
								<label className="text-xs font-semibold text-gray-500 uppercase">Data de Partida</label>
								<input
									type="datetime-local"
									className="w-full px-4 py-2.5 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all"
									value={shipmentData.departureDate}
									onChange={(e) => setShipmentData({ ...shipmentData, departureDate: e.target.value })}
								/>
							</div>

							<div className="space-y-2">
								<label className="text-xs font-semibold text-gray-500 uppercase">Previsão de Chegada</label>
								<input
									type="datetime-local"
									className="w-full px-4 py-2.5 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all"
									value={shipmentData.expectedArrival}
									onChange={(e) => setShipmentData({ ...shipmentData, expectedArrival: e.target.value })}
								/>
							</div>
						</div>

						<div className="space-y-4">
							<h4 className="text-sm font-bold text-gray-900 border-b pb-1 flex items-center gap-2 uppercase tracking-wider">
								<HiOutlineUser className="text-[#689B93]" /> Equipa & Veículo
							</h4>

							<div className="space-y-2">
								<label className="text-xs font-semibold text-gray-500 uppercase">Nome do Motorista</label>
								<input
									type="text"
									placeholder="Ex: João Manuel"
									className="w-full px-4 py-2.5 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all"
									value={shipmentData.driverName}
									onChange={(e) => setShipmentData({ ...shipmentData, driverName: e.target.value })}
								/>
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div className="space-y-2">
									<label className="text-xs font-semibold text-gray-500 uppercase">Modelo</label>
									<input
										type="text"
										placeholder="Toyota Hiace"
										className="w-full px-4 py-2.5 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all"
										value={shipmentData.vehicleModel}
										onChange={(e) => setShipmentData({ ...shipmentData, vehicleModel: e.target.value })}
									/>
								</div>
								<div className="space-y-2">
									<label className="text-xs font-semibold text-gray-500 uppercase">Matrícula</label>
									<input
										type="text"
										placeholder="LD-00-00-XX"
										className="w-full px-4 py-2.5 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all"
										value={shipmentData.vehiclePlate}
										onChange={(e) => setShipmentData({ ...shipmentData, vehiclePlate: e.target.value })}
									/>
								</div>
							</div>
						</div>
					</div>

					<div className="space-y-2 pt-2">
						<label className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-2">
							<HiOutlinePaperAirplane className="rotate-90 text-[#689B93]" /> Justificação do Envio
						</label>
						<textarea
							rows={2}
							className="w-full px-4 py-2.5 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#689B93]/20 focus:border-[#689B93] transition-all resize-none"
							placeholder="Observações adicionais sobre o envio..."
							value={shipmentData.justification}
							onChange={(e) => setShipmentData({ ...shipmentData, justification: e.target.value })}
						></textarea>
					</div>

					<div className="flex justify-end gap-3 pt-6 border-t">
						<Button
							variant="outline"
							onClick={() => setIsShipmentModalOpen(false)}
							className="px-6 rounded-xl border-gray-200 hover:bg-gray-50 font-semibold"
						>
							Cancelar
						</Button>
						<Button
							onClick={() => processAction(selectedRequestId!, 'APPROVE', shipmentData)}
							disabled={updateStatusMutation.isPending}
							className="bg-[#689B93] hover:bg-[#55827b] text-white px-8 rounded-xl shadow-lg shadow-[#689B93]/20 border-none flex items-center gap-2 font-semibold transition-all active:scale-95"
						>
							{updateStatusMutation.isPending ? 'A processar...' : (
								<>
									<HiOutlineCheck size={20} />
									Confirmar Atendimento
								</>
							)}
						</Button>
					</div>
				</div>
			</Modal>
		</Container>
	);
}
