import { useNavigate, useParams } from "react-router-dom";
import Container from "../../components/layout/school/Container";
import Button from "../../components/common/form/Button";
import { FiArrowLeft, FiCheckCircle, FiClock, FiXCircle, FiFileText, FiArrowUp } from "react-icons/fi";
import { useSchoolRequestDetail } from "../../hooks/school/useSchoolRequest";

export default function SchoolRequestDetail() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { data: request, isLoading } = useSchoolRequestDetail(id!);

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "ACCEPTED": return <FiCheckCircle className="text-green-500" size={24} />;
			case "DENIED": return <FiXCircle className="text-red-500" size={24} />;
			case "ESCALATED": return <FiArrowUp className="text-orange-500" size={24} />;
			default: return <FiClock className="text-yellow-500" size={24} />;
		}
	};

	const getStatusLabel = (status: string) => {
		switch (status) {
			case "PENDING": return "Pendente";
			case "ACCEPTED": return "Aprovado";
			case "DENIED": return "Recusado";
			case "ESCALATED": return "Escalonado";
			case "COMPLETED": return "Concluído";
			default: return status;
		}
	};

	if (isLoading) {
		return (
			<Container>
				<div className="flex items-center justify-center h-full min-h-[400px]">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6097B4]"></div>
				</div>
			</Container>
		);
	}

	if (!request) {
		return (
			<Container>
				<div className="text-center py-12">
					<p className="text-gray-500">Pedido não encontrado.</p>
					<Button onClick={() => navigate("/school/requests")} className="mt-4">
						Voltar aos Pedidos
					</Button>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<Button
				onClick={() => navigate("/school/requests")}
				variant="outline"
				className="mb-6 text-gray-500 pl-0 border-none hover:text-gray-700"
				icon={<FiArrowLeft />}
			>
				Voltar aos Pedidos
			</Button>

			<div className="flex flex-col md:flex-row gap-6">
				{/* Main Info */}
				<div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
					<div className="flex justify-between items-start mb-6">
						<div>
							<h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
								<FiFileText className="text-gray-400" />
								Pedido #{request.id.slice(0, 8)}
							</h1>
							<p className="text-sm text-gray-500">Criado em {new Date(request.createdAt).toLocaleDateString()}</p>
						</div>
						<div className="flex items-center gap-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-100">
							{getStatusIcon(request.status)}
							<span className="font-medium text-sm text-gray-700">{getStatusLabel(request.status)}</span>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
						<div className="p-4 bg-gray-50 rounded-lg">
							<p className="text-xs text-gray-500 uppercase font-semibold mb-1">Disciplina</p>
							<p className="text-lg font-medium text-gray-900">{request.discipline.name}</p>
						</div>
						<div className="p-4 bg-gray-50 rounded-lg">
							<p className="text-xs text-gray-500 uppercase font-semibold mb-1">Classe</p>
							<p className="text-lg font-medium text-gray-900">{request.schoolClass.name}</p>
						</div>
						<div className="p-4 bg-gray-50 rounded-lg">
							<p className="text-xs text-gray-500 uppercase font-semibold mb-1">Quantidade</p>
							<p className="text-2xl font-bold text-[#6097B4]">{request.quantity}</p>
						</div>
					</div>

					<h3 className="font-bold text-gray-900 mb-4">Histórico do Pedido</h3>
					<div className="relative border-l-2 border-gray-100 ml-3 space-y-8">
						{request.history.map((item, idx) => (
							<div key={idx} className="relative pl-6">
							<span className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${
								item.status === 'ACCEPTED' || item.status === 'COMPLETED' ? 'bg-green-500' :
								item.status === 'DENIED' ? 'bg-red-500' :
								item.status === 'ESCALATED' ? 'bg-orange-500' : 'bg-yellow-400'
									}`}></span>
								<p className="text-sm font-semibold text-gray-900">{item.note}</p>
								<p className="text-xs text-gray-500">{new Date(item.date).toLocaleDateString()}</p>
							</div>
						))}
					</div>
				</div>

				{/* Sidebar Info/Review */}
				{request.status === "DENIED" && request.denialReason && (
					<div className="w-full md:w-80 bg-red-50 border border-red-100 rounded-xl p-6 h-fit">
						<h3 className="text-red-800 font-bold mb-2 flex items-center gap-2">
							<FiXCircle /> Motivo da Recusa
						</h3>
						<p className="text-sm text-red-700">
							{request.denialReason}
						</p>
					</div>
				)}
			</div>
		</Container>
	);
}
