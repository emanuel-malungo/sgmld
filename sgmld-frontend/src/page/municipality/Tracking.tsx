
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Container from "../../components/layout/municipality/Container";
import {
	HiOutlineTruck,
	HiOutlineClock,
	HiOutlineMapPin,
} from "react-icons/hi2";
import { useMunicipalityDeliveries } from "../../hooks/municipality/useMunicipalityDeliveries";

export default function Tracking() {
	const { pendingDeliveries, historyDeliveries, isLoading } = useMunicipalityDeliveries();

	const allDeliveries = [...(pendingDeliveries || []), ...(historyDeliveries || [])];

	if (isLoading) {
		return (
			<Container>
				<div className="p-8 text-center">Carregando rastreamentos...</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Rastreamento de Entregas"
				subtitle="Acompanhe a localização e o estado das entregas"
				breadcrumbs={[{ label: "Município" }, { label: "Rastreamento" }]}
				icon={<HiOutlineTruck size={24} />}
			/>

			<div className="space-y-6">
				{allDeliveries.length === 0 ? (
					<div className="text-center py-12 text-gray-500">
						Nenhum rastreamento encontrado
					</div>
				) : (
					allDeliveries.map((track) => (
						<Card key={track.id} padding="lg">
							<div className="flex flex-col md:flex-row gap-6">
								{/* Route Info */}
								<div className="flex-1">
									<div className="flex items-center justify-between mb-4">
										<h3 className="text-lg font-bold text-gray-900">
											{track.code}
										</h3>
										<span
											className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${track.status === "delivered"
													? "bg-green-100 text-green-800"
													: track.status === "in_transit"
														? "bg-blue-100 text-blue-800"
														: "bg-red-100 text-red-800"
												}`}
										>
											{track.status === "delivered"
												? "Entregue"
												: track.status === "in_transit"
													? "Em Trânsito"
													: "Atrasado"}
										</span>
									</div>

									<div className="relative pl-8 border-l-2 border-gray-200 space-y-8">
										<div className="relative">
											<div className="absolute -left-[39px] bg-white border-2 border-gray-300 rounded-full p-1">
												<div className="w-3 h-3 bg-gray-400 rounded-full"></div>
											</div>
											<p className="text-xs text-gray-400 uppercase tracking-wide">
												Origem
											</p>
											<p className="font-semibold text-gray-900">{track.origin}</p>
											<div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
												<HiOutlineClock size={14} />
												<span>{track.dateSent}</span>
											</div>
										</div>

										<div className="relative">
											<div
												className={`absolute -left-[39px] bg-white border-2 rounded-full p-1 ${track.status === "delivered"
														? "border-green-600"
														: "border-blue-600"
													}`}
											>
												<div
													className={`w-3 h-3 rounded-full ${track.status === "delivered"
															? "bg-green-600"
															: "bg-blue-600"
														}`}
												></div>
											</div>
											<p className="text-xs text-gray-400 uppercase tracking-wide">
												Destino
											</p>
											<p className="font-semibold text-gray-900">
												{track.destination}
											</p>
											<div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
												<HiOutlineMapPin size={14} />
												<span>{track.dateArrival}</span>
											</div>
										</div>
									</div>
								</div>

								{/* Details Info */}
								<div className="md:w-1/3 bg-gray-50 rounded-lg p-4 border border-gray-100 h-fit">
									<h4 className="text-sm font-semibold text-gray-900 mb-3">
										Detalhes da Entrega
									</h4>

									<div className="space-y-3">
										<div>
											<p className="text-xs text-gray-500 uppercase">Lote</p>
											<p className="text-sm font-bold text-gray-900">{track.lotId}</p>
										</div>

										<div>
											<p className="text-xs text-gray-500 uppercase">Conteúdo</p>
											<p className="text-sm text-gray-700">{track.items}</p>
										</div>

										{(track.driverName || track.vehicleModel) && (
											<div>
												<p className="text-xs text-gray-500 uppercase">Transporte</p>
												<p className="text-sm text-gray-700 font-medium">{track.driverName || 'Não informado'}</p>
												<p className="text-xs text-gray-500 italic">
													{track.vehicleModel} {track.vehiclePlate ? `(${track.vehiclePlate})` : ''}
												</p>
											</div>
										)}
									</div>

									{track.observations && (
										<div className="mt-4 pt-4 border-t border-gray-200">
											<h4 className="text-sm font-semibold text-gray-800 mb-1">
												Observações
											</h4>
											<p className="text-sm text-gray-600">{track.observations}</p>
										</div>
									)}
								</div>
							</div>
						</Card>
					))
				)}
			</div>
		</Container>
	);
}
