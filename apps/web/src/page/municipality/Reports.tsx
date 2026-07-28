
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Container from "../../components/layout/municipality/Container";
import {
	HiOutlineChartPie,
	HiOutlineDocumentArrowDown,
	HiOutlineTableCells,
} from "react-icons/hi2";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { useMunicipalityReports } from "../../hooks/municipality/useMunicipalityReports";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#163F5E', '#1e3a5f', '#2d5a87', '#3d6a97', '#4b7aa8'];
const STATUS_COLORS = {
	PENDING: '#EAB308', // Yellow
	APPROVED: '#22C55E', // Green
	REJECTED: '#EF4444', // Red
	DELIVERED: '#3B82F6' // Blue
};

export default function Reports() {
	const { data, isLoading } = useMunicipalityReports();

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

		// Sheet 2: Schools
		const schoolData = [['Escola', 'Livros', 'Percentagem']];
		data.schoolDistribution.forEach(s => {
			schoolData.push([s.name, s.value.toString(), `${s.percentage}%`]);
		});
		const wsSchool = XLSX.utils.aoa_to_sheet(schoolData);
		XLSX.utils.book_append_sheet(wb, wsSchool, "Distribuição");

		// Sheet 3: Requests
		const reqData = [['Status', 'Quantidade', 'Percentagem']];
		data.requestStats.forEach(r => {
			reqData.push([r.status, r.count.toString(), `${r.percentage}%`]);
		});
		const wsReq = XLSX.utils.aoa_to_sheet(reqData);
		XLSX.utils.book_append_sheet(wb, wsReq, "Pedidos");

		XLSX.writeFile(wb, "Relatorio_Municipal.xlsx");
	};

	const handleExportPDF = () => {
		if (!data) return;

		const doc = new jsPDF();

		// Header
		doc.setFontSize(20);
		doc.text("Relatório Municipal - SGMLD", 14, 22);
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

		// Schools
		const finalY = (doc as any).lastAutoTable.finalY || 50;
		doc.text("Distribuição por Escola", 14, finalY + 15);

		autoTable(doc, {
			startY: finalY + 20,
			head: [['Escola', 'Quantidade', 'Percentagem']],
			body: data.schoolDistribution.map(s => [s.name, s.value.toString(), `${s.percentage}%`]),
		});

		// Requests
		const finalY2 = (doc as any).lastAutoTable.finalY || 100;
		doc.text("Status dos Pedidos", 14, finalY2 + 15);

		autoTable(doc, {
			startY: finalY2 + 20,
			head: [['Status', 'Quantidade', 'Percentagem']],
			body: data.requestStats.map(r => [r.status, r.count.toString(), `${r.percentage}%`]),
		});

		doc.save("Relatorio_Municipal.pdf");
	};

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Relatórios Municipais"
					subtitle="Análise estratégica e operacional do município"
					breadcrumbs={[{ label: "Município" }, { label: "Relatórios" }]}
					icon={<HiOutlineChartPie size={24} />}
				/>
				<div className="flex items-center justify-center h-full min-h-[400px]">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#689B93]"></div>
				</div>
			</Container>
		);
	}

	// Prepare chart data defaults if empty
	const schoolData = data?.schoolDistribution || [];
	const requestData = data?.requestStats.map(stat => ({
		name: stat.status,
		value: stat.count,
		percentage: stat.percentage
	})) || [];


	return (
		<Container>
			<HeaderPage
				title="Relatórios Municipais"
				subtitle="Análise estratégica e operacional do município"
				breadcrumbs={[{ label: "Município" }, { label: "Relatórios" }]}
				icon={<HiOutlineChartPie size={24} />}
				actions={
					<div className="flex gap-3">
						<Button
							variant="outline"
							icon={<HiOutlineTableCells size={20} />}
							className="border-[#689B93] text-[#689B93] hover:bg-[#689B93] hover:text-white"
							onClick={handleExportExcel}
						>
							Exportar Excel
						</Button>
						<Button
							icon={<HiOutlineDocumentArrowDown size={20} />}
							className="bg-[#689B93] hover:bg-[#55827b] text-white border-none"
							onClick={handleExportPDF}
						>
							Exportar PDF
						</Button>
					</div>
				}
			/>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Card title="Distribuição de Livros por Escola (Top 5)">
					<div className="h-64">
						{schoolData.length > 0 ? (
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={schoolData as any[]}
										cx="50%"
										cy="50%"
										innerRadius={60}
										outerRadius={80}
										paddingAngle={5}
										dataKey="value"
									>
										{schoolData.map((_entry, index) => (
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
						{schoolData.map((s, idx) => (
							<div key={idx}>
								<div className="flex justify-between text-sm">
									<span className="text-gray-600 truncate max-w-[200px]" title={s.name}>{s.name}</span>
									<span className="font-medium text-gray-900">{s.percentage}%</span>
								</div>
								<div className="w-full bg-gray-200 rounded-full h-2">
									<div
										className="bg-[#689B93] h-2 rounded-full"
										style={{ width: `${s.percentage}%`, backgroundColor: COLORS[idx % COLORS.length] }}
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
							<p className="text-xs text-gray-400">Média municipal</p>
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
