import { useState } from "react";
import HeaderPage from "../../components/common/HeaderPage";
import Table from "../../components/common/Table";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Container from "../../components/layout/municipality/Container";
import {
	HiOutlineTruck,
	HiOutlineCheckCircle,
	HiOutlineMagnifyingGlass,
	HiOutlineFunnel,
} from "react-icons/hi2";
import { useMunicipalityDeliveries } from "../../hooks/municipality/useMunicipalityDeliveries";
import { toast } from "react-hot-toast";

export default function Deliveries() {
	const [activeTab, setActiveTab] = useState<"pending" | "history">("pending");
	const [searchTerm, setSearchTerm] = useState("");

	const { pendingDeliveries, historyDeliveries, isLoading, confirmDelivery } = useMunicipalityDeliveries();

	const handleConfirm = (id: string) => {
		confirmDelivery.mutate(id, {
			onSuccess: () => toast.success("Entrega confirmada com sucesso!"),
			onError: () => toast.error("Erro ao confirmar entrega.")
		});
	};

	const columns = [
		{ header: "Código", accessor: "code" },
		{ header: "Origem", accessor: "origin" },
		{
			header: "Lote / Transporte",
			accessor: "lotId",
			render: (lotId: string, row: any) => (
				<div className="flex flex-col">
					<span className="font-bold text-gray-900">{lotId}</span>
					{row.driverName && (
						<span className="text-xs text-gray-500 line-clamp-1">
							{row.driverName} {row.vehiclePlate ? `(${row.vehiclePlate})` : ''}
						</span>
					)}
				</div>
			)
		},
		{ header: "Data Envio", accessor: "dateSent" },
		{ header: "Prev. Chegada", accessor: "dateArrival" },
		{ header: "Itens", accessor: "items" },
		{
			header: "Status",
			accessor: "status",
			render: (value: string) => (
				<Badge
					variant={
						value === "delivered" ? "success" : value === "in_transit" ? "warning" : "default"
					}
				>
					{value === "delivered" ? "Entregue" : "Em Trânsito"}
				</Badge>
			),
		},
		{
			header: "Ações",
			accessor: "id",
			render: (id: string) =>
				activeTab === "pending" && (
					<Button
						variant="primary"
						size="sm"
						icon={<HiOutlineCheckCircle />}
						onClick={() => handleConfirm(id)}
						disabled={confirmDelivery.isPending}
					>
						{confirmDelivery.isPending ? "Processando..." : "Confirmar"}
					</Button>
				),
		},
	];

	// Safe access to data in case it is undefined during loading/error
	const currentData = activeTab === "pending" ? pendingDeliveries : historyDeliveries;
	const data = Array.isArray(currentData) ? currentData : [];

	const filteredData = data.filter((item) =>
		item.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
		item.origin?.toLowerCase().includes(searchTerm.toLowerCase())
	);

	if (isLoading) {
		return (
			<Container>
				<div className="p-8 text-center">Carregando entregas...</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Recebimentos"
				subtitle="Gerencie as entregas de material pedagógico"
				breadcrumbs={[{ label: "Município" }, { label: "Entregas" }]}
				icon={<HiOutlineTruck size={24} />}
				actions={
					<Button variant="outline" icon={<HiOutlineFunnel />}>
						Filtrar
					</Button>
				}
			/>

			<div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
				{/* Tabs */}
				<div className="flex border-b border-gray-100">
					<button
						className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === "pending"
							? "text-primary border-b-2 border-primary"
							: "text-gray-500 hover:text-gray-700"
							}`}
						onClick={() => setActiveTab("pending")}
					>
						Pendentes ({pendingDeliveries?.length || 0})
					</button>
					<button
						className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === "history"
							? "text-primary border-b-2 border-primary"
							: "text-gray-500 hover:text-gray-700"
							}`}
						onClick={() => setActiveTab("history")}
					>
						Histórico ({historyDeliveries?.length || 0})
					</button>
				</div>

				{/* Filters */}
				<div className="p-4 border-b border-gray-100 bg-gray-50">
					<div className="relative">
						<HiOutlineMagnifyingGlass
							className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
							size={20}
						/>
						<Input
							placeholder="Buscar por código ou origem..."
							className="pl-10"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				</div>

				{/* Table */}
				<Table
					columns={columns}
					data={filteredData}
					emptyMessage="Nenhuma entrega encontrada."
				/>
			</div>
		</Container>
	);
}
