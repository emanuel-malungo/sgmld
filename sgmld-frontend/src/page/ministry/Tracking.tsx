import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Input from "../../components/common/form/Input";
import { FiMap, FiSearch, FiTruck, FiLoader } from "react-icons/fi";
import { useMovementManagement } from "../../hooks/ministry/useMovement";
import type { MovementStatus } from "../../types/ministry/movement.types";

export default function TrackingMinistry() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [page, setPage] = useState(1);

	const {
		movements,
		isLoading,
	} = useMovementManagement({
		page,
		limit: 10,
		search: searchTerm,
	});

	const getStatusLabel = (status: MovementStatus) => {
		switch (status) {
			case "IN_TRANSIT": return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">Em Trânsito</span>;
			case "DELIVERED": return <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">Entregue</span>;
			case "DELAYED": return <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">Atrasado</span>;
			case "CANCELLED": return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">Cancelado</span>;
			default: return status;
		}
	};

	return (
		<Container>
			<HeaderPage
				title="Rastreamento"
				subtitle="Monitoramento em tempo real das entregas"
				icon={<FiMap size={28} />}
			/>

			<div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
				<div className="w-full md:w-1/3">
					<Input
						label="Pesquisar Envio"
						placeholder="Código ou Destino..."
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

			{isLoading ? (
				<div className="flex justify-center items-center py-12">
					<FiLoader className="animate-spin text-gray-400" size={32} />
				</div>
			) : movements.length === 0 ? (
				<div className="text-center py-12 text-gray-500">
					Nenhuma movimentação encontrada.
				</div>
			) : (
				<div className="grid grid-cols-1 gap-4">
					{movements.map(ship => (
						<div
							key={ship.id}
							className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer flex flex-col md:flex-row justify-between items-center"
							onClick={() => navigate(`/ministry/tracking/${ship.id}`)}
						>
							<div className="flex items-center gap-4 mb-4 md:mb-0">
								<div className="bg-[#A49788]/10 p-3 rounded-full text-[#A49788]">
									<FiTruck size={24} />
								</div>
								<div>
									<h3 className="text-lg font-bold text-gray-900">{ship.code}</h3>
									<p className="text-sm text-gray-500">
										{ship.origin?.name || "Origem"} ➔ <span className="text-gray-900 font-medium">{ship.destination?.name || "Destino"}</span>
									</p>
									<p className="text-xs text-gray-400 mt-1">
										Lote: {ship.lot?.code} - {ship.lot?.discipline?.name} - {ship.lot?.schoolClass?.name}
									</p>
									<p className="text-xs text-gray-600 font-medium mt-1">
										Quantidade: {ship.quantity?.toLocaleString() || 0} livros {ship.quantityReceived && ship.quantityReceived !== ship.quantity ? `(Recebido: ${ship.quantityReceived.toLocaleString()})` : ''}
									</p>
								</div>
							</div>
							<div className="flex flex-col items-end gap-2">
								{getStatusLabel(ship.status)}
								<p className="text-sm text-gray-500">
									Estimativa: <span className="font-mono">{new Date(ship.expectedArrival).toLocaleDateString()}</span>
								</p>
							</div>
						</div>
					))}
				</div>
			)}
		</Container>
	);
}
