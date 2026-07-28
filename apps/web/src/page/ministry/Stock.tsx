import { useState } from "react";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Select from "../../components/common/form/Select";
import Input from "../../components/common/form/Input";
import Button from "../../components/common/form/Button";
import { FiPackage, FiSearch, FiClock, FiUser, FiLoader, FiPlusCircle, FiX } from "react-icons/fi";
import { useStockManagement, useStockHistory } from "../../hooks/ministry/useStock";
import useInstitutionManagement from "../../hooks/ministry/useInstitution";
import { useActiveDisciplines, useActiveSchoolClasses } from "../../hooks/ministry/useCatalog";
import { toastSuccess, toastError } from "../../utils/toast.utils";
import { useAuthContext } from "../../contexts/AuthContext";

type Tab = "overview" | "history";

export default function StockMinistry() {
	const { user } = useAuthContext();
	const [activeTab, setActiveTab] = useState<Tab>("overview");
	const [selectedInstitution, setSelectedInstitution] = useState("all");
	const [searchTerm, setSearchTerm] = useState("");
	const [page, setPage] = useState(1);

	// Modal State
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [adjustmentData, setAdjustmentData] = useState({
		institutionId: "",
		disciplineId: "",
		classId: "",
		quantity: 0,
		reason: "",
		responsible: user?.name || "",
	});

	// Institutions Options
	const { institutions: institutionList } = useInstitutionManagement({ limit: 100 });
	const institutionOptions = [
		{ value: "all", label: "Todas as Instituições" },
		...institutionList.map(i => ({ value: i.id, label: i.name }))
	];

	// Catalog Data for Modal
	const { data: disciplinesList } = useActiveDisciplines();
	const disciplines = disciplinesList || [];

	const { data: classesList } = useActiveSchoolClasses();
	const schoolClasses = classesList || [];

	// Stock Data
	const {
		stocks,
		isLoading: isLoadingStock,
		manualAdjustment,
		isAdjusting
	} = useStockManagement({
		page: activeTab === "overview" ? page : 1,
		limit: 10,
		institutionId: selectedInstitution === "all" ? undefined : selectedInstitution,
		search: searchTerm,
	});

	// History Data
	const {
		data: historyData,
		isLoading: isLoadingHistory
	} = useStockHistory({
		page: activeTab === "history" ? page : 1,
		limit: 10,
		institutionId: selectedInstitution === "all" ? undefined : selectedInstitution,
		search: searchTerm,
	});

	const historyList = historyData?.data || [];

	const handleTabChange = (tab: Tab) => {
		setActiveTab(tab);
		setPage(1); // Reset page on tab change
	};

	const handleAdjustmentSubmit = async () => {
		if (!adjustmentData.institutionId || !adjustmentData.disciplineId || !adjustmentData.classId || !adjustmentData.reason || adjustmentData.quantity === 0) {
			toastError("Por favor, preencha todos os campos corretamente.");
			return;
		}

		try {
			await manualAdjustment({
				...adjustmentData,
				quantity: Number(adjustmentData.quantity)
			});
			toastSuccess("Ajuste de stock realizado com sucesso!");
			setIsModalOpen(false);
			// Reset form
			setAdjustmentData({
				institutionId: "",
				disciplineId: "",
				classId: "",
				quantity: 0,
				reason: "",
				responsible: user?.name || "",
			});
		} catch (error: any) {
			const msg = error.response?.data?.message || "Erro ao realizar ajuste de stock.";
			toastError(msg);
		}
	};

	return (
		<Container>
			<div className="flex justify-between items-start mb-6">
				<HeaderPage
					title="Gestão de Stock"
					subtitle="Monitoramento e auditoria do inventário de livros"
					icon={<FiPackage size={28} />}
				/>
				<Button
					onClick={() => setIsModalOpen(true)}
					className="bg-blue-600 hover:bg-blue-700 text-white"
					icon={<FiPlusCircle />}
				>
					Ajuste Manual / Entrada
				</Button>
			</div>

			{/* Tabs */}
			<div className="mb-6 border-b border-gray-200">
				<div className="flex space-x-8">
					<button
						onClick={() => handleTabChange("overview")}
						className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors relative ${activeTab === "overview"
							? "text-[#A49788]"
							: "text-gray-500 hover:text-gray-700"
							}`}
					>
						<FiPackage size={18} />
						Visão Geral
						{activeTab === "overview" && (
							<span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A49788] rounded-t-full" />
						)}
					</button>

					<button
						onClick={() => handleTabChange("history")}
						className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors relative ${activeTab === "history"
							? "text-[#A49788]"
							: "text-gray-500 hover:text-gray-700"
							}`}
					>
						<FiClock size={18} />
						Histórico de Movimentações
						{activeTab === "history" && (
							<span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A49788] rounded-t-full" />
						)}
					</button>
				</div>
			</div>

			{/* Content */}
			{activeTab === "overview" ? (
				<div className="space-y-6 animate-fade-in">
					{/* Filters */}
					<div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
						<div className="w-full md:w-1/3">
							<Select
								label="Filtrar por Instituição"
								options={institutionOptions}
								value={selectedInstitution}
								onChange={(e) => {
									setSelectedInstitution(e.target.value);
									setPage(1);
								}}
								fullWidth
							/>
						</div>
						<div className="w-full md:w-1/3">
							<Input
								label="Pesquisar"
								placeholder="Disciplina ou Classe..."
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
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Instituição</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Disciplina</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Classe</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Qtd. Confirmada</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Última Atualização</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-200">
									{isLoadingStock ? (
										<tr>
											<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
												<div className="flex justify-center items-center gap-2">
													<FiLoader className="animate-spin" /> Carregando...
												</div>
											</td>
										</tr>
									) : stocks.length === 0 ? (
										<tr>
											<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
												Nenhum registro encontrado.
											</td>
										</tr>
									) : (
										stocks.map((item) => (
											<tr key={item.id} className="hover:bg-gray-50 transition-colors">
												<td className="px-6 py-4 text-sm text-gray-600">{item.institution?.name || "Desconhecido"}</td>
												<td className="px-6 py-4 text-sm font-medium text-gray-900">{item.discipline?.name || "N/A"}</td>
												<td className="px-6 py-4 text-sm text-gray-600">{item.schoolClass?.name || "N/A"}</td>
												<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
													{item.quantity.toLocaleString()}
												</td>
												<td className="px-6 py-4 text-sm text-gray-500 text-right">{new Date(item.updatedAt).toLocaleDateString()}</td>
											</tr>
										))
									)}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			) : (
				<div className="space-y-6 animate-fade-in">
					{/* Filters (Reused) */}
					<div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
						<div className="w-full md:w-1/3">
							<Select
								label="Filtrar por Instituição"
								options={institutionOptions}
								value={selectedInstitution}
								onChange={(e) => {
									setSelectedInstitution(e.target.value);
									setPage(1);
								}}
								fullWidth
							/>
						</div>
						<div className="w-full md:w-1/3">
							<Input
								label="Pesquisar"
								placeholder="Descrição, Origem..."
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

					<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="bg-gray-50 border-b border-gray-200">
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Data</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Descrição</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Tipo</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Origem/Responsável</th>
										<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Quantidade</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-200">
									{isLoadingHistory ? (
										<tr>
											<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
												<div className="flex justify-center items-center gap-2">
													<FiLoader className="animate-spin" /> Carregando...
												</div>
											</td>
										</tr>
									) : historyList.length === 0 ? (
										<tr>
											<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
												Nenhum registro de histórico encontrado.
											</td>
										</tr>
									) : (
										historyList.map((item) => (
											<tr key={item.id} className="hover:bg-gray-50 transition-colors">
												<td className="px-6 py-4 text-sm text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</td>
												<td className="px-6 py-4 text-sm font-medium text-gray-900">{item.description}</td>
												<td className="px-6 py-4">
													<span className={`px-2 py-1 rounded-full text-xs font-medium 
                                                        ${item.action === 'ENTRY' ? 'bg-green-100 text-green-700' :
															item.action === 'EXIT' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
														{item.action === 'ENTRY' ? 'Entrada' : item.action === 'EXIT' ? 'Saída' : 'Ajuste'}
													</span>
												</td>
												<td className="px-6 py-4 text-sm text-gray-600">
													<div className="flex flex-col">
														<span>{item.origin}</span>
														<span className="text-xs text-gray-400 flex items-center gap-1">
															<FiUser size={10} /> {item.responsible}
														</span>
													</div>
												</td>
												<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
													{item.action === 'EXIT' ? '-' : '+'}{item.quantity.toLocaleString()}
												</td>
											</tr>
										))
									)}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			)}

			{/* Manual Adjustment Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
					<div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 animate-fade-in-up">
						<div className="flex justify-between items-center mb-6">
							<h3 className="text-lg font-bold text-gray-900">Ajuste Manual / Entrada de Stock</h3>
							<button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
								<FiX size={24} />
							</button>
						</div>

						<div className="space-y-4">
							<Select
								label="Instituição"
								options={institutionList.map(i => ({ value: i.id, label: i.name }))}
								value={adjustmentData.institutionId}
								onChange={(e) => setAdjustmentData({ ...adjustmentData, institutionId: e.target.value })}
								fullWidth
							/>

							<div className="grid grid-cols-2 gap-4">
								<Select
									label="Disciplina"
									options={[{ value: "", label: "Selecione..." }, ...disciplines.map(d => ({ value: d.id, label: d.name }))]}
									value={adjustmentData.disciplineId}
									onChange={(e) => setAdjustmentData({ ...adjustmentData, disciplineId: e.target.value })}
									fullWidth
								/>
								<Select
									label="Classe"
									options={[{ value: "", label: "Selecione..." }, ...schoolClasses.map(c => ({ value: c.id, label: c.name }))]}
									value={adjustmentData.classId}
									onChange={(e) => setAdjustmentData({ ...adjustmentData, classId: e.target.value })}
									fullWidth
								/>
							</div>

							<Input
								label="Quantidade (Positivo para adicionar, Negativo para remover)"
								type="number"
								value={adjustmentData.quantity}
								onChange={(e) => setAdjustmentData({ ...adjustmentData, quantity: Number(e.target.value) })}
								fullWidth
							/>

							<Input
								label="Responsável"
								value={adjustmentData.responsible}
								onChange={(e) => setAdjustmentData({ ...adjustmentData, responsible: e.target.value })}
								fullWidth
								readOnly
							/>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">Motivo / Justificativa</label>
								<textarea
									className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#A49788] focus:border-transparent outline-none transition-all"
									rows={3}
									placeholder="Ex: Recebimento da Gráfica, Correção de inventário..."
									value={adjustmentData.reason}
									onChange={(e) => setAdjustmentData({ ...adjustmentData, reason: e.target.value })}
								></textarea>
							</div>

							<div className="flex justify-end gap-3 mt-6">
								<Button
									variant="outline"
									onClick={() => setIsModalOpen(false)}
									disabled={isAdjusting}
								>
									Cancelar
								</Button>
								<Button
									onClick={handleAdjustmentSubmit}
									loading={isAdjusting}
									className="bg-blue-600 hover:bg-blue-700 text-white"
								>
									Confirmar Ajuste
								</Button>
							</div>
						</div>
					</div>
				</div>
			)}
		</Container>
	);
}
