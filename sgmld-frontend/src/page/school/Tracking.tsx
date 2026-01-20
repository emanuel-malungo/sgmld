import Container from "../../components/layout/school/Container";
import { FiMapPin, FiClock, FiPackage, FiLoader } from "react-icons/fi";
import { useSchoolMovements } from "../../hooks/school/useSchoolTracking";
import type { MovementStatus } from "../../types/ministry/movement.types";

// Status mapping
const statusMap: Record<MovementStatus, { label: string; color: string }> = {
	IN_TRANSIT: { label: "Em Trânsito", color: "bg-blue-100 text-blue-800" },
	DELIVERED: { label: "Entregue", color: "bg-green-100 text-green-800" },
	DELAYED: { label: "Atrasado", color: "bg-red-100 text-red-800" },
	CANCELLED: { label: "Cancelado", color: "bg-gray-100 text-gray-800" },
};

export default function SchoolTracking() {
	const { data: movements, isLoading } = useSchoolMovements();

	if (isLoading) {
		return (
			<Container>
				<div className="flex items-center justify-center py-12">
					<FiLoader className="animate-spin text-4xl text-[#6097B4]" />
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<div className="mb-8">
				<h1 className="text-2xl font-bold text-gray-900">Rastreamento de Entregas</h1>
				<p className="text-gray-500">Acompanhe a localização dos seus pedidos em tempo real</p>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
				{movements?.map(movement => (
					<div key={movement.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
						<div className="p-6 border-b border-gray-100 bg-gray-50">
							<div className="flex justify-between items-start mb-4">
								<h3 className="font-bold text-gray-900 flex items-center gap-2">
									<FiPackage /> {movement.code}
								</h3>
								<span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusMap[movement.status].color}`}>
									{statusMap[movement.status].label}
								</span>
							</div>
							<div className="space-y-2 text-sm text-gray-600">
								<div className="flex items-center gap-2">
									<FiMapPin className="text-gray-400" /> Origem: {movement.origin?.name}
								</div>
								<div className="flex items-center gap-2">
									<FiClock className="text-gray-400" /> Previsão: {new Date(movement.expectedArrival).toLocaleDateString()}
								</div>
								<div className="flex items-center gap-2">
									<FiPackage className="text-gray-400" /> {movement.lot?.quantity} {movement.lot?.discipline?.name} ({movement.lot?.schoolClass?.name})
								</div>
							</div>
						</div>

						<div className="p-6">
							<h4 className="text-sm font-semibold text-gray-900 mb-6">Linha do Tempo</h4>
							<div className="relative border-l-2 border-gray-200 ml-3 space-y-8">
								{/* Departure */}
								<div className="relative pl-8">
									<span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white bg-[#6097B4]"></span>
									<div>
										<p className="text-sm font-medium text-gray-900">Saiu do Depósito</p>
										<p className="text-xs text-gray-500">{movement.origin?.name}</p>
										<p className="text-xs text-gray-400 mt-1">{new Date(movement.departureDate).toLocaleString()}</p>
									</div>
								</div>

								{/* In Transit */}
								{movement.status === 'IN_TRANSIT' && (
									<div className="relative pl-8">
										<span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white bg-blue-500 animate-pulse"></span>
										<div>
											<p className="text-sm font-medium text-gray-900">A caminho</p>
											<p className="text-xs text-gray-500">Em Trânsito</p>
											<p className="text-xs text-gray-400 mt-1">Atualizado agora</p>
										</div>
									</div>
								)}

								{/* Arrival */}
								<div className="relative pl-8">
									<span className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${movement.status === 'DELIVERED' ? 'bg-[#6097B4]' : 'bg-gray-300'}`}></span>
									<div>
										<p className={`text-sm font-medium ${movement.status === 'DELIVERED' ? 'text-gray-900' : 'text-gray-400'}`}>Chegada</p>
										<p className="text-xs text-gray-500">{movement.destination?.name}</p>
										<p className="text-xs text-gray-400 mt-1">
											{movement.arrivalDate ? new Date(movement.arrivalDate).toLocaleString() : `${new Date(movement.expectedArrival).toLocaleDateString()} (Previsto)`}
										</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				))}

				{(!movements || movements.length === 0) && (
					<div className="col-span-full py-12 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
						<FiPackage className="mx-auto text-4xl mb-3 text-gray-300" />
						<p>Nenhuma movimentação em andamento.</p>
					</div>
				)}
			</div>
		</Container>
	);
}
