import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Select from "../../components/common/form/Select";
import Button from "../../components/common/form/Button";
import { FiInbox, FiLoader } from "react-icons/fi";
import { useRequestManagement } from "../../hooks/ministry/useRequest";
import type { RequestStatus } from "../../types/ministry/request.types";

const statusOptions = [
	{ value: "all", label: "Todos os Estados" },
	{ value: "PENDING", label: "Pendente" },
	{ value: "ESCALATED", label: "Escalonado" },
	{ value: "ACCEPTED", label: "Aprovado" },
	{ value: "DENIED", label: "Recusado" },
	{ value: "COMPLETED", label: "Concluído" },
];

export default function RequestsMinistry() {
	const navigate = useNavigate();
	const [page, setPage] = useState(1);
	const [selectedStatus, setSelectedStatus] = useState("all");

	const {
		requests,
		isLoading,
		pagination: meta,
	} = useRequestManagement({
		page,
		limit: 10,
		status: selectedStatus === "all" ? undefined : (selectedStatus as RequestStatus),
	});

	const getStatusLabel = (status: string) => {
		switch (status) {
			case "PENDING": return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Pendente</span>;
			case "ESCALATED": return <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-semibold">Escalonado</span>;
			case "ACCEPTED": return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">Aprovado</span>;
			case "DENIED": return <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">Recusado</span>;
			case "COMPLETED": return <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">Concluído</span>;
			default: return status;
		}
	};

	return (
		<Container>
			<HeaderPage
				title="Pedidos e Solicitações"
				subtitle="Gerenciamento de pedidos das escolas"
				icon={<FiInbox size={28} />}
			/>

			{/* Filters */}
			<div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
				<div className="w-full md:w-1/4">
					<Select
						label="Filtrar por Estado"
						options={statusOptions}
						value={selectedStatus}
						onChange={(e) => {
							setSelectedStatus(e.target.value);
							setPage(1);
						}}
						fullWidth
					/>
				</div>
			</div>

			{/* Table */}
			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left">
						<thead className="bg-gray-50 border-b border-gray-200">
							<tr>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Data</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Escola</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Disciplina</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Classe</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Qtd.</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Estado</th>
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
							) : requests.length === 0 ? (
								<tr>
									<td colSpan={6} className="px-6 py-8 text-center text-gray-500">
										Nenhum pedido encontrado.
									</td>
								</tr>
							) : (
								requests.map((req) => (
									<tr
										key={req.id}
										className="hover:bg-gray-50 cursor-pointer transition-colors"
										onClick={() => navigate(`/ministry/requests/${req.id}`)}
									>
										<td className="px-6 py-4 text-sm text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</td>
										<td className="px-6 py-4 text-sm font-medium text-gray-900">{req.requester?.name || "Desconhecido"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{req.discipline?.name || "N/A"}</td>
										<td className="px-6 py-4 text-sm text-gray-600">{req.schoolClass?.name || "N/A"}</td>
										<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{req.quantity.toLocaleString()}</td>
										<td className="px-6 py-4 text-center">{getStatusLabel(req.status)}</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>

				{/* Pagination (Simple) */}
				{meta && meta.totalPages > 1 && (
					<div className="flex justify-end p-4 border-t border-gray-200 gap-2">
						<Button
							variant="outline"
							disabled={page === 1}
							onClick={() => setPage(p => Math.max(1, p - 1))}
						>
							Anterior
						</Button>
						<span className="flex items-center px-2 text-sm text-gray-600">
							Página {meta.page} de {meta.totalPages}
						</span>
						<Button
							variant="outline"
							disabled={page === meta.totalPages}
							onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
						>
							Próxima
						</Button>
					</div>
				)}
			</div>
		</Container>
	);
}
