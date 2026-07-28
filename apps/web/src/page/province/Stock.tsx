import { useState } from "react";
import { useNavigate } from "react-router-dom";
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Badge from "../../components/common/Badge";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineArchiveBox,
	HiOutlineCheckCircle,
	HiOutlineMagnifyingGlass,
	HiOutlineTruck,
	HiOutlineArrowDownTray,
	HiOutlineExclamationTriangle,
	HiOutlineClock,
	HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { useProvinceStock } from "../../hooks/province/useProvinceStock";

export default function Stock() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState<"inventory" | "lots" | "history">("inventory");
	const [searchTerm, setSearchTerm] = useState("");

	const { stock, receivedLots, stockHistory, isLoading, isError } = useProvinceStock();

	// Filter functions
	const filteredStock = (stock as any[]).filter(item =>
		item.discipline.toLowerCase().includes(searchTerm.toLowerCase()) ||
		item.schoolClass.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const filteredLots = (receivedLots as any[]).filter(lot =>
		lot.lotCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
		lot.trackingCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
		lot.origin.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const filteredHistory = (stockHistory as any[]).filter(h =>
		h.discipline.toLowerCase().includes(searchTerm.toLowerCase()) ||
		h.schoolClass.toLowerCase().includes(searchTerm.toLowerCase()) ||
		h.description.toLowerCase().includes(searchTerm.toLowerCase())
	);

	// Export to CSV
	const exportToCSV = () => {
		let csvContent = "";
		let data: any[] = [];
		let headers: string[] = [];

		if (activeTab === "inventory") {
			headers = ["Disciplina", "Classe", "Quantidade", "Estado"];
			data = filteredStock.map(item => [
				item.discipline,
				item.schoolClass,
				item.quantity,
				item.status === 'available' ? 'Disponível' : item.status === 'low' ? 'Baixo' : 'Sem Stock'
			]);
		} else if (activeTab === "lots") {
			headers = ["Código Lote", "Rastreamento", "Origem", "Disciplina", "Classe", "Quantidade", "Data Chegada"];
			data = filteredLots.map(lot => [
				lot.lotCode,
				lot.trackingCode,
				lot.origin,
				lot.discipline,
				lot.schoolClass,
				lot.quantity,
				lot.arrivalDate ? new Date(lot.arrivalDate).toLocaleDateString() : '-'
			]);
		} else {
			headers = ["Data", "Ação", "Disciplina", "Classe", "Quantidade", "Origem", "Responsável"];
			data = filteredHistory.map(h => [
				new Date(h.createdAt).toLocaleDateString(),
				h.action === 'ENTRY' ? 'Entrada' : h.action === 'EXIT' ? 'Saída' : 'Ajuste',
				h.discipline,
				h.schoolClass,
				h.quantity,
				h.origin,
				h.responsible
			]);
		}

		csvContent = headers.join(",") + "\n";
		data.forEach(row => {
			// Basic CSV escaping
			csvContent += row.map((v: any) => `"${String(v).replace(/"/g, '""')}"`).join(",") + "\n";
		});

		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
		const link = document.createElement("a");
		const url = URL.createObjectURL(blob);
		link.setAttribute("href", url);
		link.setAttribute("download", `stock_provincial_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`);
		link.style.visibility = 'hidden';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const getStockStats = () => {
		const total = (stock as any[]).reduce((sum, item) => sum + item.quantity, 0);
		const outOfStock = (stock as any[]).filter(item => item.quantity === 0).length;
		const lowStock = (stock as any[]).filter(item => item.status === 'low').length;
		return { total, outOfStock, lowStock };
	};

	const stats = getStockStats();

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Stock Provincial"
					subtitle="Controlo completo de inventário e movimentações"
					breadcrumbs={[{ label: "Província" }, { label: "Stock" }]}
					icon={<HiOutlineArchiveBox size={24} />}
				/>
				<div className="flex items-center justify-center h-64">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			</Container>
		);
	}

	if (isError) {
		return (
			<Container>
				<HeaderPage
					title="Stock Provincial"
					subtitle="Controlo completo de inventário e movimentações"
					breadcrumbs={[{ label: "Província" }, { label: "Stock" }]}
					icon={<HiOutlineArchiveBox size={24} />}
				/>
				<div className="flex flex-col items-center justify-center h-64">
					<HiOutlineExclamationCircle className="w-12 h-12 text-red-500 mb-4" />
					<p className="text-gray-500">Erro ao carregar stock provincial</p>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Gestão de Stock Provincial"
				subtitle="Controlo completo de inventário, lotes e histórico"
				breadcrumbs={[{ label: "Província" }, { label: "Stock" }]}
				icon={<HiOutlineArchiveBox size={24} />}
			/>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
				<Card padding="md">
					<div className="flex items-center gap-3">
						<div className="p-3 bg-blue-100 rounded-lg">
							<HiOutlineArchiveBox className="w-6 h-6 text-blue-600" />
						</div>
						<div>
							<p className="text-sm text-gray-500">Total em Stock</p>
							<p className="text-2xl font-bold text-gray-900">{stats.total.toLocaleString()}</p>
						</div>
					</div>
				</Card>
				<Card padding="md">
					<div className="flex items-center gap-3">
						<div className="p-3 bg-green-100 rounded-lg">
							<HiOutlineCheckCircle className="w-6 h-6 text-green-600" />
						</div>
						<div>
							<p className="text-sm text-gray-500">Itens Disponíveis</p>
							<p className="text-2xl font-bold text-gray-900">{stock.length - stats.outOfStock}</p>
						</div>
					</div>
				</Card>
				<Card padding="md">
					<div className="flex items-center gap-3">
						<div className="p-3 bg-yellow-100 rounded-lg">
							<HiOutlineExclamationTriangle className="w-6 h-6 text-yellow-600" />
						</div>
						<div>
							<p className="text-sm text-gray-500">Stock Baixo</p>
							<p className="text-2xl font-bold text-gray-900">{stats.lowStock}</p>
						</div>
					</div>
				</Card>
				<Card padding="md">
					<div className="flex items-center gap-3">
						<div className="p-3 bg-red-100 rounded-lg">
							<HiOutlineExclamationTriangle className="w-6 h-6 text-red-600" />
						</div>
						<div>
							<p className="text-sm text-gray-500">Sem Stock</p>
							<p className="text-2xl font-bold text-gray-900">{stats.outOfStock}</p>
						</div>
					</div>
				</Card>
			</div>

			{/* Tabs and Actions */}
			<div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden mb-6">
				<div className="flex flex-col sm:flex-row justify-between items-center p-4 border-b border-gray-100">
					<div className="flex bg-gray-100 p-1 rounded-lg mb-4 sm:mb-0">
						<button
							className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "inventory"
								? "bg-white text-[#163F5E] shadow-sm"
								: "text-gray-500 hover:text-gray-700"
								}`}
							onClick={() => setActiveTab("inventory")}
						>
							<HiOutlineArchiveBox className="inline mr-2" size={18} />
							Inventário
						</button>
						<button
							className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "lots"
								? "bg-white text-[#163F5E] shadow-sm"
								: "text-gray-500 hover:text-gray-700"
								}`}
							onClick={() => setActiveTab("lots")}
						>
							<HiOutlineTruck className="inline mr-2" size={18} />
							Lotes Recebidos
						</button>
						<button
							className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "history"
								? "bg-white text-[#163F5E] shadow-sm"
								: "text-gray-500 hover:text-gray-700"
								}`}
							onClick={() => setActiveTab("history")}
						>
							<HiOutlineClock className="inline mr-2" size={18} />
							Histórico
						</button>
					</div>

					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							icon={<HiOutlineTruck size={18} />}
							onClick={() => navigate('/province/deliveries')}
						>
							Ver Recebimentos
						</Button>
						<Button
							className="bg-[#163F5E] hover:bg-[#0f2e46] text-white"
							size="sm"
							icon={<HiOutlineArrowDownTray size={18} />}
							onClick={exportToCSV}
						>
							Exportar
						</Button>
					</div>
				</div>

				{/* Search */}
				<div className="p-4 bg-gray-50 border-b border-gray-100">
					<div className="relative">
						<HiOutlineMagnifyingGlass
							className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
							size={20}
						/>
						<Input
							placeholder={`Buscar ${activeTab === 'inventory' ? 'no inventário' : activeTab === 'lots' ? 'lotes' : 'histórico'}...`}
							className="pl-10"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				</div>

				{/* Inventory Tab */}
				{activeTab === "inventory" && (
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
									<th className="px-6 py-4">Disciplina</th>
									<th className="px-6 py-4">Classe</th>
									<th className="px-6 py-4 text-right">Quantidade</th>
									<th className="px-6 py-4 text-center">Estado</th>
									<th className="px-6 py-4 text-right">Última Atualização</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{filteredStock.length === 0 ? (
									<tr>
										<td colSpan={5} className="px-6 py-12 text-center text-gray-500">
											{searchTerm ? 'Nenhum item encontrado' : 'Nenhum item em stock'}
										</td>
									</tr>
								) : (
									filteredStock.map((item) => (
										<tr key={item.id} className="hover:bg-gray-50 transition-colors">
											<td className="px-6 py-4 text-sm font-medium text-gray-900">
												{item.discipline}
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{item.schoolClass}
											</td>
											<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
												{item.quantity.toLocaleString()}
											</td>
											<td className="px-6 py-4 text-center">
												<Badge
													variant={item.status === "available" ? "success" : item.status === "low" ? "warning" : "danger"}
												>
													{item.status === "available" ? "Disponível" : item.status === "low" ? "Baixo" : "Sem Stock"}
												</Badge>
											</td>
											<td className="px-6 py-4 text-sm text-gray-500 text-right">
												{new Date(item.lastUpdated).toLocaleDateString('pt-BR')}
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				)}

				{/* Received Lots Tab */}
				{activeTab === "lots" && (
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
									<th className="px-6 py-4">Código Lote</th>
									<th className="px-6 py-4">Rastreamento</th>
									<th className="px-6 py-4">Origem</th>
									<th className="px-6 py-4">Disciplina/Classe</th>
									<th className="px-6 py-4 text-right">Qtd.</th>
									<th className="px-6 py-4">Data Chegada</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{filteredLots.length === 0 ? (
									<tr>
										<td colSpan={6} className="px-6 py-12 text-center text-gray-500">
											{searchTerm ? 'Nenhum lote encontrado' : 'Nenhum lote recebido do Ministério'}
										</td>
									</tr>
								) : (
									filteredLots.map((lot) => (
										<tr key={lot.id} className="hover:bg-gray-50 transition-colors">
											<td className="px-6 py-4 text-sm font-medium text-gray-900">
												{lot.lotCode}
											</td>
											<td className="px-6 py-4 text-sm text-blue-600 font-mono">
												{lot.trackingCode}
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{lot.origin}
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{lot.discipline} - {lot.schoolClass}
											</td>
											<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
												{lot.quantity.toLocaleString()}
											</td>
											<td className="px-6 py-4 text-sm text-gray-500">
												{lot.arrivalDate ? new Date(lot.arrivalDate).toLocaleDateString('pt-BR') : '-'}
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				)}

				{/* History Tab */}
				{activeTab === "history" && (
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
									<th className="px-6 py-4">Data</th>
									<th className="px-6 py-4">Ação</th>
									<th className="px-6 py-4">Disciplina/Classe</th>
									<th className="px-6 py-4 text-right">Qtd.</th>
									<th className="px-6 py-4">Origem/Destino</th>
									<th className="px-6 py-4">Responsável</th>
									<th className="px-6 py-4 text-right">Descrição</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{filteredHistory.length === 0 ? (
									<tr>
										<td colSpan={7} className="px-6 py-12 text-center text-gray-500">
											{searchTerm ? 'Nenhum registro encontrado' : 'Nenhum histórico disponível'}
										</td>
									</tr>
								) : (
									filteredHistory.map((h) => (
										<tr key={h.id} className="hover:bg-gray-50 transition-colors">
											<td className="px-6 py-4 text-sm text-gray-500">
												{new Date(h.createdAt).toLocaleDateString('pt-BR')}
											</td>
											<td className="px-6 py-4">
												<Badge
													variant={
														h.action === 'ENTRY' ? 'success' :
															h.action === 'EXIT' ? 'warning' : 'default'
													}
												>
													{h.action === 'ENTRY' ? 'Entrada' :
														h.action === 'EXIT' ? 'Saída' : 'Ajuste'}
												</Badge>
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{h.discipline} - {h.schoolClass}
											</td>
											<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
												{h.action === 'EXIT' ? '-' : '+'}{h.quantity.toLocaleString()}
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{h.origin}
											</td>
											<td className="px-6 py-4 text-sm text-gray-600">
												{h.responsible}
											</td>
											<td className="px-6 py-4 text-sm text-gray-500 text-right">
												{h.description}
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</Container>
	);
}
