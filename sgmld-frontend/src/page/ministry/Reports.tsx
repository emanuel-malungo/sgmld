import { useState } from "react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/form/Button";
import HeaderPage from "../../components/common/HeaderPage";
import Container from "../../components/layout/ministry/Container";
import { useMinistryReports } from "../../hooks/ministry/useMinistryReports";
import { FiBarChart2, FiPieChart, FiTrendingUp, FiActivity, FiTruck, FiUsers, FiDownload } from "react-icons/fi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const colorClasses = [
	"bg-blue-500",
	"bg-green-500",
	"bg-orange-500",
	"bg-purple-500",
	"bg-gray-400"
];

export default function ReportsMinistry() {
	const [activeTab, setActiveTab] = useState<"operational" | "strategic">("operational");
	const [isExporting, setIsExporting] = useState(false);

	const {
		operationalMetrics,
		recentMovements,
		regionalDistribution,
		logisticsMetrics,
		isLoading,
		isError
	} = useMinistryReports();

	const handleExportPDF = () => {
		if (!operationalMetrics || !recentMovements || !regionalDistribution || !logisticsMetrics) {
			alert('Dados não disponíveis para exportação');
			return;
		}

		setIsExporting(true);
		try {
			const doc = new jsPDF();
			const reportType = activeTab === 'operational' ? 'Operacional' : 'Estratégico';

			// Header
			doc.setFontSize(20);
			doc.text(`Relatório ${reportType} - Ministério`, 14, 22);
			doc.setFontSize(11);
			doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}`, 14, 30);

			if (activeTab === 'operational') {
				// Métricas Operacionais
				doc.setFontSize(14);
				doc.text("Métricas Operacionais", 14, 45);

				autoTable(doc, {
					startY: 50,
					head: [['Métrica', 'Valor']],
					body: [
						['Entradas Hoje', operationalMetrics.todayEntries.toLocaleString()],
						['Saídas Hoje', operationalMetrics.todayExits.toLocaleString()],
						['Pedidos Atendidos', operationalMetrics.fulfilledRequests.toString()],
						['Taxa de Atendimento', `${operationalMetrics.fulfillmentRate}%`],
						['Alertas Ativos', operationalMetrics.activeAlerts.toString()],
					],
				});

				// Movimentações Recentes
				const finalY1 = (doc as any).lastAutoTable.finalY || 80;
				doc.setFontSize(14);
				doc.text("Movimentações Recentes de Stock", 14, finalY1 + 15);

				autoTable(doc, {
					startY: finalY1 + 20,
					head: [['Item', 'Tipo', 'Quantidade', 'Status']],
					body: recentMovements.slice(0, 10).map(m => [
						m.item,
						m.type,
						`${m.type === 'Entrada' ? '+' : '-'}${m.quantity.toLocaleString()}`,
						'Confirmado'
					]),
				});
			} else {
				// Distribuição Regional
				doc.setFontSize(14);
				doc.text("Distribuição de Instituições", 14, 45);

				autoTable(doc, {
					startY: 50,
					head: [['Região/Tipo', 'Quantidade', 'Percentagem']],
					body: regionalDistribution.map(r => [
						r.region,
						r.count.toString(),
						`${r.value}%`
					]),
				});

				// Métricas Logísticas
				const finalY2 = (doc as any).lastAutoTable.finalY || 100;
				doc.setFontSize(14);
				doc.text("Eficiência Logística Global", 14, finalY2 + 15);

				autoTable(doc, {
					startY: finalY2 + 20,
					head: [['Métrica', 'Valor']],
					body: [
						['Tempo Médio de Entrega', `${logisticsMetrics.avgDeliveryTime} dias`],
						['Taxa de Sucesso', `${logisticsMetrics.successRate}%`],
						['Livros Distribuídos (Ano)', logisticsMetrics.booksDistributed.toLocaleString()],
					],
				});
			}

			const date = new Date().toISOString().split('T')[0];
			doc.save(`Relatorio_${reportType}_${date}.pdf`);
		} catch (error) {
			console.error('Erro ao exportar PDF:', error);
			alert('Erro ao exportar relatório. Tente novamente.');
		} finally {
			setIsExporting(false);
		}
	};

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Relatórios e Estatísticas"
					subtitle="Análise de dados operacionais e estratégicos"
					icon={<FiBarChart2 size={28} />}
				/>
				<div className="flex items-center justify-center h-64">
					<div className="text-gray-500">Carregando relatórios...</div>
				</div>
			</Container>
		);
	}

	if (isError) {
		return (
			<Container>
				<HeaderPage
					title="Relatórios e Estatísticas"
					subtitle="Análise de dados operacionais e estratégicos"
					icon={<FiBarChart2 size={28} />}
				/>
				<div className="flex items-center justify-center h-64">
					<div className="text-red-500">Erro ao carregar relatórios. Tente novamente.</div>
				</div>
			</Container>
		);
	}

	const operationalMetricsData = [
		{
			title: "Entradas Hoje",
			value: operationalMetrics?.todayEntries.toLocaleString() || "0",
			icon: <FiTrendingUp className="text-green-500" />,
			trend: "livros recebidos"
		},
		{
			title: "Saídas Hoje",
			value: operationalMetrics?.todayExits.toLocaleString() || "0",
			icon: <FiTrendingUp className="text-blue-500" />,
			trend: "livros enviados"
		},
		{
			title: "Pedidos Atendidos",
			value: operationalMetrics?.fulfilledRequests.toString() || "0",
			icon: <FiTruck className="text-orange-500" />,
			trend: `${operationalMetrics?.fulfillmentRate}% taxa`
		},
		{
			title: "Alertas Ativos",
			value: operationalMetrics?.activeAlerts.toString() || "0",
			icon: <FiActivity className="text-red-500" />,
			trend: `${operationalMetrics?.alertsTrend >= 0 ? '+' : ''}${operationalMetrics?.alertsTrend} vs ontem`
		},
	];

	return (
		<Container>
			<div className="flex items-center justify-between mb-6">
				<HeaderPage
					title="Relatórios e Estatísticas"
					subtitle="Análise de dados operacionais e estratégicos"
					icon={<FiBarChart2 size={28} />}
				/>
				<Button
					onClick={handleExportPDF}
					disabled={isExporting}
					icon={<FiDownload size={18} />}
					className="bg-[#A49788] hover:bg-[#8d8276] text-white border-none"
				>
					{isExporting ? 'Exportando...' : 'Exportar PDF'}
				</Button>
			</div>

			{/* Tabs */}
			<div className="flex space-x-8 mb-8 border-b border-gray-200">
				<button
					onClick={() => setActiveTab("operational")}
					className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === "operational" ? "text-[#A49788]" : "text-gray-500 hover:text-gray-700"
						}`}
				>
					Relatórios Operacionais
					{activeTab === "operational" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A49788]" />}
				</button>
				<button
					onClick={() => setActiveTab("strategic")}
					className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === "strategic" ? "text-[#A49788]" : "text-gray-500 hover:text-gray-700"
						}`}
				>
					Relatórios Estratégicos (Ministério)
					{activeTab === "strategic" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A49788]" />}
				</button>
			</div>

			{activeTab === "operational" ? (
				<div className="animate-fade-in space-y-6">
					{/* Metrics Grid */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
						{operationalMetricsData.map((metric, idx) => (
							<div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
								<div className="flex justify-between items-start mb-2">
									<span className="text-gray-500 text-sm font-medium">{metric.title}</span>
									<div className="p-2 bg-gray-50 rounded-lg">{metric.icon}</div>
								</div>
								<h3 className="text-2xl font-bold text-gray-900">{metric.value}</h3>
								<p className="text-xs text-gray-500 mt-1">{metric.trend}</p>
							</div>
						))}
					</div>

					{/* Operational Table */}
					<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
						<h3 className="text-lg font-bold text-gray-900 mb-4">Movimentações Recentes de Stock</h3>
						<div className="overflow-x-auto">
							<table className="w-full text-left">
								<thead className="bg-gray-50 border-b border-gray-200">
									<tr>
										<th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Item</th>
										<th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Tipo</th>
										<th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Qtd</th>
										<th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-200">
									{recentMovements && recentMovements.length > 0 ? (
										recentMovements.map((movement, idx) => (
											<tr key={idx}>
												<td className="px-6 py-3 text-sm text-gray-900">{movement.item}</td>
												<td className="px-6 py-3 text-sm text-gray-600">{movement.type}</td>
												<td className="px-6 py-3 text-sm font-bold text-gray-900 text-right">
													{movement.type === 'Entrada' ? '+' : '-'}{movement.quantity.toLocaleString()}
												</td>
												<td className="px-6 py-3">
													<Badge variant="success">Confirmado</Badge>
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={4} className="px-6 py-6 text-center text-gray-500">
												Nenhuma movimentação recente
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			) : (
				<div className="animate-fade-in space-y-6">
					{/* Strategic Charts Area */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
						<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
							<h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
								<FiPieChart className="text-gray-400" />
								Distribuição Nacional de Instituições
							</h3>
							<div className="space-y-4">
								{regionalDistribution && regionalDistribution.length > 0 ? (
									regionalDistribution.map((item, idx) => (
										<div key={idx}>
											<div className="flex justify-between text-sm mb-1">
												<span>{item.region}</span>
												<span className="font-bold">{item.value}% ({item.count})</span>
											</div>
											<div className="w-full bg-gray-100 rounded-full h-2.5">
												<div 
													className={`h-2.5 rounded-full ${colorClasses[idx % colorClasses.length]}`} 
													style={{ width: `${item.value}%` }}
												></div>
											</div>
										</div>
									))
								) : (
									<p className="text-gray-500 text-center py-8">Sem dados disponíveis</p>
								)}
							</div>
						</div>

						<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
							<h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
								<FiActivity className="text-gray-400" />
								Pedidos Pendentes por Região
							</h3>
							<div className="space-y-3">
								{regionalDistribution && regionalDistribution.length > 0 ? (
									regionalDistribution.map((item, idx) => (
										<div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
											<span className="text-sm font-medium text-gray-700">{item.region}</span>
											<Badge variant="warning">{item.count} instituições</Badge>
										</div>
									))
								) : (
									<p className="text-gray-500 text-center py-8">Sem dados disponíveis</p>
								)}
							</div>
							<p className="text-sm text-gray-500 mt-4">
								* Dados baseados nas instituições cadastradas por província.
							</p>
						</div>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
						<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-3">
							<h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
								<FiUsers className="text-gray-400" />
								Eficiência Logística Global
							</h3>
							<div className="flex flex-col md:flex-row gap-8 justify-around items-center">
								<div className="text-center">
									<p className="text-3xl font-bold text-gray-900">
										{logisticsMetrics?.avgDeliveryTime || '0'} dias
									</p>
									<p className="text-sm text-gray-500">Tempo Médio de Entrega</p>
								</div>
								<div className="text-center">
									<p className="text-3xl font-bold text-green-600">
										{logisticsMetrics?.successRate || '0'}%
									</p>
									<p className="text-sm text-gray-500">Entregas sem Incidentes</p>
								</div>
								<div className="text-center">
									<p className="text-3xl font-bold text-blue-600">
										{logisticsMetrics?.booksDistributed 
											? (logisticsMetrics.booksDistributed / 1000000).toFixed(1) + 'M'
											: '0'
										}
									</p>
									<p className="text-sm text-gray-500">Livros Distribuídos (Ano)</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}
		</Container>
	);
}
