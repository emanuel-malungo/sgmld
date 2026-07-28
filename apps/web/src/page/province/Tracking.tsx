
import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineTruck,
	HiOutlineMapPin,
	HiOutlineCalendar,
	HiOutlineExclamationTriangle,
	HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { useProvinceTracking } from "../../hooks/province/useProvinceTracking";

export default function Tracking() {
	const { data: tracks, isLoading, isError } = useProvinceTracking();

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Rastreamento Logístico"
					subtitle="Monitore as movimentações de lotes em tempo real"
					breadcrumbs={[{ label: "Província" }, { label: "Rastreamento" }]}
					icon={<HiOutlineTruck size={24} />}
				/>
				<div className="flex justify-center items-center h-64">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#163F5E]"></div>
				</div>
			</Container>
		);
	}

	if (isError) {
		return (
			<Container>
				<HeaderPage
					title="Rastreamento Logístico"
					subtitle="Monitore as movimentações de lotes em tempo real"
					breadcrumbs={[{ label: "Província" }, { label: "Rastreamento" }]}
					icon={<HiOutlineTruck size={24} />}
				/>
				<div className="flex flex-col items-center justify-center h-64 text-red-600">
					<HiOutlineExclamationCircle size={48} className="mb-2" />
					<p>Erro ao carregar o rastreamento. Tente novamente.</p>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Rastreamento Logístico"
				subtitle="Monitore as movimentações de lotes em tempo real"
				breadcrumbs={[{ label: "Província" }, { label: "Rastreamento" }]}
				icon={<HiOutlineTruck size={24} />}
			/>

			<div className="space-y-6">
				{tracks?.map((track) => (
					<Card key={track.id} className="border-l-4 border-[#163F5E]">
						<div className="flex flex-col md:flex-row justify-between gap-6">
							{/* Left: Info */}
							<div className="flex-1 space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-bold text-gray-900">
										{track.lotId}
									</h3>
									<span
										className={`px-3 py-1 rounded-full text-xs font-semibold ${track.status === "in_transit"
											? "bg-blue-100 text-[#163F5E]"
											: track.status === "delayed"
												? "bg-red-100 text-red-800"
												: "bg-green-100 text-green-800"
											}`}
									>
										{track.status === "in_transit"
											? "Em Trânsito"
											: track.status === "delayed"
												? "Atrasado"
												: "Entregue"}
									</span>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div className="flex items-start gap-3">
										<HiOutlineMapPin className="mt-1 text-gray-400" />
										<div>
											<p className="text-xs text-gray-500">Origem</p>
											<p className="text-sm font-medium text-gray-900">
												{track.origin}
											</p>
											<p className="text-xs text-gray-400 mt-1">
												{track.departureDate}
											</p>
										</div>
									</div>
									<div className="flex items-start gap-3">
										<HiOutlineMapPin className="mt-1 text-gray-400" />
										<div>
											<p className="text-xs text-gray-500">Destino</p>
											<p className="text-sm font-medium text-gray-900">
												{track.destination}
											</p>
											<p className="text-xs text-gray-400 mt-1">
												Previsto: {track.estimatedArrival}
											</p>
										</div>
									</div>
								</div>

								{track.alert && (
									<div className="flex items-center gap-2 p-3 bg-red-50 text-red-800 text-sm rounded-lg border border-red-100">
										<HiOutlineExclamationTriangle size={18} />
										<span>{track.alert}</span>
									</div>
								)}

								{(track.driverName || track.vehicleModel) && (
									<div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
										<h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
											<HiOutlineTruck size={14} /> Dados de Transporte
										</h4>
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
											{track.driverName && (
												<div>
													<p className="text-[10px] text-gray-500 uppercase">Motorista</p>
													<p className="text-sm font-medium text-gray-900">{track.driverName}</p>
												</div>
											)}
											{track.vehicleModel && (
												<div>
													<p className="text-[10px] text-gray-500 uppercase">Veículo / Placa</p>
													<p className="text-sm font-medium text-gray-900">
														{track.vehicleModel} {track.vehiclePlate ? `- ${track.vehiclePlate}` : ''}
													</p>
												</div>
											)}
										</div>
									</div>
								)}
							</div>

							{/* Right: Timeline */}
							<div className="flex-1 md:border-l md:border-gray-100 md:pl-6">
								<h4 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
									<HiOutlineCalendar className="text-gray-400" />
									Linha do Tempo
								</h4>
								<div className="relative space-y-6 pl-4 border-l-2 border-gray-200">
									{track.updates.map((update, idx) => (
										<div key={idx} className="relative">
											<div className="absolute -left-[21px] top-1 w-3 h-3 bg-[#163F5E] rounded-full border-2 border-white ring-1 ring-gray-200"></div>
											<p className="text-xs text-gray-500">{update.time}</p>
											<p className="text-sm text-gray-700">{update.message}</p>
										</div>
									))}
									<div className="relative">
										<div className="absolute -left-[21px] top-1 w-3 h-3 bg-gray-300 rounded-full border-2 border-white"></div>
										<p className="text-sm text-gray-400 italic">
											Localização Atual: {track.currentLocation}
										</p>
									</div>
								</div>
							</div>
						</div>
					</Card>
				))}
				{(!tracks || tracks.length === 0) && (
					<div className="text-center py-12 text-gray-500 bg-white rounded-lg shadow-sm">
						<p>Nenhum rastreamento ativo encontrado.</p>
					</div>
				)}
			</div>
		</Container>
	);
}
