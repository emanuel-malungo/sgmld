
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineChartPie,
	HiOutlineDocumentArrowDown,
	HiOutlineTableCells,
} from "react-icons/hi2";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


import { useProvinceReports } from "../../hooks/province/useProvinceReports";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#163F5E', '#1e3a5f', '#2d5a87', '#3d6a97', '#4b7aa8'];
const STATUS_COLORS = {
	PENDING: '#EAB308', // Yellow
	APPROVED: '#22C55E', // Green
	REJECTED: '#EF4444', // Red
	DELIVERED: '#3B82F6' // Blue
};

export default function Reports() {
	const { data, isLoading } = useProvinceReports();

	const handleExportExcel = () => {
		if (!data) return;

		const wb = XLSX.utils.book_new();

		// Sheet 1: Summary
		const summaryData = [
			['Métrica', 'Valor'],
			['Total Movimentado', data.summary.totalMovements],
			['Taxa de Atendimento (%)', data.summary.fulfillmentRate],
			['Alertas Ativos', data.summary.activeAlerts]
		];
		const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
		XLSX.utils.book_append_sheet(wb, wsSummary, "Resumo");

		// Sheet 2: Municipalities
		const muniData = [['Município', 'Livros', 'Percentagem']];
		data.municipalityDistribution.forEach(m => {
			muniData.push([m.name, m.value.toString(), `${m.percentage}%`]);
		});
		const wsMuni = XLSX.utils.aoa_to_sheet(muniData);
		XLSX.utils.book_append_sheet(wb, wsMuni, "Distribuição");

		// Sheet 3: Requests
		const reqData = [['Status', 'Quantidade', 'Percentagem']];
		data.requestStats.forEach(r => {
			reqData.push([r.status, r.count.toString(), `${r.percentage}%`]);
		});
		const wsReq = XLSX.utils.aoa_to_sheet(reqData);
		XLSX.utils.book_append_sheet(wb, wsReq, "Pedidos");

		XLSX.writeFile(wb, "Relatorio_Provincial.xlsx");
	};

	const handleExportPDF = () => {
		if (!data) return;

		const doc = new jsPDF();

		// Header
		doc.setFontSize(20);
		doc.text("Relatório Provincial - SGMLD", 14, 22);
		doc.setFontSize(11);
		doc.text(`Data de Emissão: ${new Date().toLocaleDateString()}`, 14, 30);

		// Summary
		doc.setFontSize(14);
		doc.text("Resumo Executivo", 14, 45);

		autoTable(doc, {
			startY: 50,
			head: [['Métrica', 'Valor']],
			body: [
				['Total Movimentado', data.summary.totalMovements.toString()],
				['Taxa de Atendimento (%)', `${data.summary.fulfillmentRate}`],
				['Alertas Ativos', data.summary.activeAlerts.toString()],
			],
		});

		// Municipalities
		const finalY = (doc as any).lastAutoTable.finalY || 50;
		doc.text("Distribuição por Município", 14, finalY + 15);

		autoTable(doc, {
			startY: finalY + 20,
			head: [['Município', 'Quantidade', 'Percentagem']],
			body: data.municipalityDistribution.map(m => [m.name, m.value.toString(), `${m.percentage}%`]),
		});

		// Requests
		const finalY2 = (doc as any).lastAutoTable.finalY || 100;
		doc.text("Status dos Pedidos", 14, finalY2 + 15);

		autoTable(doc, {
			startY: finalY2 + 20,
			head: [['Status', 'Quantidade', 'Percentagem']],
			body: data.requestStats.map(r => [r.status, r.count.toString(), `${r.percentage}%`]),
		});

		doc.save("Relatorio_Provincial.pdf");
	};

	if (isLoading) {
		return (
			<Container>
				<div className="flex items-center justify-center h-full min-h-[400px]">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			</Container>
		);
	}

	// Prepare chart data defaults if empty
	const municipalityData = data?.municipalityDistribution || [];
	const requestData = data?.requestStats.map(stat => ({
		name: stat.status,
		value: stat.count,
		percentage: stat.percentage
	})) || [];


	return (
		<Container>
			<HeaderPage
				title="Relatórios Estratégicos"
				subtitle="Análise de dados e exportação de relatórios provinciais"
				breadcrumbs={[{ label: "Província" }, { label: "Relatórios" }]}
				icon={<HiOutlineChartPie size={24} />}
				actions={
					<div className="flex gap-3">
						<Button
							variant="outline"
							icon={<HiOutlineTableCells size={20} />}
							className="border-[#163F5E] text-[#163F5E] hover:bg-[#163F5E] hover:text-white"
							onClick={handleExportExcel}
						>
							Exportar Excel
						</Button>
						<Button
							icon={<HiOutlineDocumentArrowDown size={20} />}
							className="bg-[#163F5E] hover:bg-[#0f2e46] text-white border-none"
							onClick={handleExportPDF}
						>
							Exportar PDF
						</Button>
					</div>
				}
			/>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Card title="Distribuição de Livros por Município (Top 5)">
					<div className="h-64">
						{municipalityData.length > 0 ? (
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={municipalityData as any[]}
										cx="50%"
										cy="50%"
										innerRadius={60}
										outerRadius={80}
										paddingAngle={5}
										dataKey="value"
									>
										{municipalityData.map((_entry, index) => (
											<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
										))}
									</Pie>
									<Tooltip />
								</PieChart>
							</ResponsiveContainer>
						) : (
							<div className="h-full flex items-center justify-center text-gray-400">
								Sem dados
							</div>
						)}
					</div>
					<div className="mt-4 space-y-2">
						{municipalityData.map((m, idx) => (
							<div key={idx}>
								<div className="flex justify-between text-sm">
									<span className="text-gray-600">{m.name}</span>
									<span className="font-medium text-gray-900">{m.percentage}%</span>
								</div>
								<div className="w-full bg-gray-200 rounded-full h-2">
									<div
										className="bg-[#163F5E] h-2 rounded-full"
										style={{ width: `${m.percentage}%`, backgroundColor: COLORS[idx % COLORS.length] }}
									></div>
								</div>
							</div>
						))}
					</div>
				</Card>

				<Card title="Status dos Pedidos">
					<div className="h-64">
						{requestData.length > 0 ? (
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={requestData}
										cx="50%"
										cy="50%"
										innerRadius={60}
										outerRadius={80}
										paddingAngle={5}
										dataKey="value"
									>
										{requestData.map((entry, index) => (
											<Cell
												key={`cell-${index}`}
												fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS] || '#9CA3AF'}
											/>
										))}
									</Pie>
									<Tooltip />
									<Legend />
								</PieChart>
							</ResponsiveContainer>
						) : (
							<div className="h-full flex items-center justify-center text-gray-400">
								Sem dados
							</div>
						)}
					</div>
					<div className="mt-4 grid grid-cols-2 gap-4">
						{requestData.map((stat, idx) => (
							<div key={idx} className="p-3 bg-gray-50 rounded-lg text-center border border-gray-100">
								<p className="text-2xl font-bold" style={{ color: STATUS_COLORS[stat.name as keyof typeof STATUS_COLORS] || '#374151' }}>
									{stat.value}
								</p>
								<p className="text-xs text-gray-500 font-medium">{stat.name}</p>
							</div>
						))}
					</div>
				</Card>

				<Card title="Resumo Executivo" className="md:col-span-2">
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
						<div>
							<p className="text-sm text-gray-500 mb-1">Total Movimentado (Total)</p>
							<p className="text-2xl font-bold text-gray-900">{data?.summary.totalMovements || 0}</p>
							<p className="text-xs text-gray-400">Movimentos registados</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Taxa de Atendimento</p>
							<p className="text-2xl font-bold text-gray-900">{data?.summary.fulfillmentRate || 0}%</p>
							<p className="text-xs text-gray-400">Média provincial</p>
						</div>
						<div>
							<p className="text-sm text-gray-500 mb-1">Alertas Ativos</p>
							<p className="text-2xl font-bold text-red-600">{data?.summary.activeAlerts || 0}</p>
							<p className="text-xs text-red-500">Stock crítico</p>
						</div>
					</div>
				</Card>
			</div>
		</Container>
	);
}
