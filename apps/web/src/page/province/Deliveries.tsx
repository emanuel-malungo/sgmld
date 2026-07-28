
import { useState } from "react";
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Button from "../../components/common/form/Button";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineArchiveBoxArrowDown,
	HiOutlineCheckCircle,
	HiOutlineExclamationCircle,
} from "react-icons/hi2";
import {
	useProvincePendingDeliveries,
	useProvinceDeliveryHistory,
	useConfirmProvinceDelivery
} from "../../hooks/province/useProvinceDeliveries";
import { toastSuccess, toastError } from "../../utils/toast.utils";

export default function Deliveries() {
	const [activeTab, setActiveTab] = useState<"pending" | "history">("pending");

	const {
		data: pendingDeliveries,
		isLoading: isLoadingPending,
		isError: isErrorPending
	} = useProvincePendingDeliveries();

	const {
		data: historyDeliveries,
		isLoading: isLoadingHistory,
		isError: isErrorHistory
	} = useProvinceDeliveryHistory();

	const confirmDeliveryMutation = useConfirmProvinceDelivery();

	const handleConfirm = async (id: string) => {
		try {
			await confirmDeliveryMutation.mutateAsync(id);
			toastSuccess('Recebimento confirmado com sucesso!');
		} catch (error) {
			toastError('Erro ao confirmar recebimento.');
		}
	};

	const isLoading = activeTab === "pending" ? isLoadingPending : isLoadingHistory;
	const isError = activeTab === "pending" ? isErrorPending : isErrorHistory;

	const renderContent = () => {
		if (isLoading) {
			return (
				<div className="flex justify-center items-center h-48">
					<div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			);
		}

		if (isError) {
			return (
				<div className="flex flex-col items-center justify-center h-48 text-red-600">
					<HiOutlineExclamationCircle size={32} className="mb-2" />
					<p>Erro ao carregar os dados. Tente novamente.</p>
				</div>
			);
		}

		if (activeTab === "pending") {
			return (
				<Card padding="none">
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
									<th className="px-6 py-4">Código do Lote</th>
									<th className="px-6 py-4">Conteúdo</th>
									<th className="px-6 py-4">Origem</th>
									<th className="px-6 py-4">Envio / Chegada</th>
									<th className="px-6 py-4">Estado</th>
									<th className="px-6 py-4 text-right">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{pendingDeliveries?.map((delivery) => (
									<tr key={delivery.id} className="hover:bg-gray-50 transition-colors">
										<td className="px-6 py-4 text-sm font-medium text-gray-900">
											{delivery.code}
										</td>
										<td className="px-6 py-4 text-sm text-gray-700">
											{delivery.items}
										</td>
										<td className="px-6 py-4 text-sm text-gray-500">
											{delivery.origin}
										</td>
										<td className="px-6 py-4 text-sm text-gray-500">
											<div>Envio: {delivery.dateSent}</div>
											<div className="text-gray-400">Chegada: {delivery.dateArrival}</div>
										</td>
										<td className="px-6 py-4">
											<span
												className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${delivery.status === "in_transit"
													? "bg-blue-100 text-[#163F5E]"
													: "bg-yellow-100 text-yellow-800"
													}`}
											>
												{delivery.status === "in_transit"
													? "Em Trânsito"
													: "Aguardando Confirmação"}
											</span>
										</td>
										<td className="px-6 py-4 text-right">
											<div className="flex items-center justify-end gap-2">
												<Button
													size="sm"
													onClick={() => handleConfirm(delivery.id)}
													icon={<HiOutlineCheckCircle size={18} />}
													title="Confirmar Recebimento"
													className="bg-[#163F5E] hover:bg-[#0f2e46] text-white border-none"
												>
													Confirmar
												</Button>
											</div>
										</td>
									</tr>
								))}
								{(!pendingDeliveries || pendingDeliveries.length === 0) && (
									<tr>
										<td colSpan={6} className="px-6 py-8 text-center text-gray-500">
											Nenhum recebimento pendente.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</Card>
			);
		} else {
			return (
				<Card padding={(!historyDeliveries || historyDeliveries.length === 0) ? "lg" : "none"}>
					{historyDeliveries && historyDeliveries.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
										<th className="px-6 py-4">Código do Lote</th>
										<th className="px-6 py-4">Conteúdo</th>
										<th className="px-6 py-4">Origem</th>
										<th className="px-6 py-4">Chegada</th>
										<th className="px-6 py-4">Estado</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-100">
									{historyDeliveries.map((delivery) => (
										<tr key={delivery.id} className="hover:bg-gray-50 transition-colors">
											<td className="px-6 py-4 text-sm font-medium text-gray-900">
												{delivery.code}
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{delivery.items}
											</td>
											<td className="px-6 py-4 text-sm text-gray-500">
												{delivery.origin}
											</td>
											<td className="px-6 py-4 text-sm text-gray-500">
												{delivery.dateArrival}
											</td>
											<td className="px-6 py-4">
												<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
													Recebido
												</span>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<div className="text-center py-12">
							<HiOutlineArchiveBoxArrowDown className="mx-auto h-12 w-12 text-gray-300" />
							<h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum histórico disponível</h3>
							<p className="mt-1 text-sm text-gray-500">Os lotes confirmados aparecerão aqui.</p>
						</div>
					)}
				</Card>
			);
		}
	};

	return (
		<Container>
			<HeaderPage
				title="Recebimento de Lotes"
				subtitle="Confirme o recebimento de lotes do Ministério para atualizar o stock provincial"
				breadcrumbs={[{ label: "Província" }, { label: "Recebimentos" }]}
				icon={<HiOutlineArchiveBoxArrowDown size={24} />}
				actions={
					<div className="flex bg-gray-100 p-1 rounded-lg">
						<button
							className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "pending"
								? "bg-white text-gray-900 shadow-sm"
								: "text-gray-500 hover:text-gray-700"
								}`}
							onClick={() => setActiveTab("pending")}
						>
							Pendentes
						</button>
						<button
							className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "history"
								? "bg-white text-gray-900 shadow-sm"
								: "text-gray-500 hover:text-gray-700"
								}`}
							onClick={() => setActiveTab("history")}
						>
							Histórico
						</button>
					</div>
				}
			/>

			{renderContent()}
		</Container>
	);
}
