import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import { FiPlus, FiClipboard, FiCheckCircle } from "react-icons/fi";
import Container from "../../components/layout/school/Container"
import { useSchoolRequests, useCreateBatchRequests } from "../../hooks/school/useSchoolRequest";
import { useDisciplines, useSchoolClasses } from "../../hooks/ministry/useCatalog";
import { toastWarning } from "../../utils/toast.utils";

export default function SchoolRequests() {
	const navigate = useNavigate();
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Fetch data
	const { data: requests, isLoading } = useSchoolRequests();
	const { data: disciplinesData } = useDisciplines();
	const { data: classesData } = useSchoolClasses();
	const createBatchMutation = useCreateBatchRequests();

	// Form State
	const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>([]);
	const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
	const [quantity, setQuantity] = useState("");

	const disciplines = disciplinesData?.data || [];
	const classes = classesData?.data || [];

	const handleCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (selectedDisciplines.length === 0 || selectedClasses.length === 0 || !quantity) {
			toastWarning("Preencha todos os campos obrigatórios");
			return;
		}

		try {
			await createBatchMutation.mutateAsync({
				disciplineIds: selectedDisciplines,
				classIds: selectedClasses,
				quantity: parseInt(quantity)
			});
			setIsModalOpen(false);
			resetForm();
		} catch (error) {
			// Error handled by mutation
		}
	};

	const resetForm = () => {
		setSelectedDisciplines([]);
		setSelectedClasses([]);
		setQuantity("");
	};

	const toggleSelection = (item: string, list: string[], setList: (l: string[]) => void) => {
		if (list.includes(item)) {
			setList(list.filter(i => i !== item));
		} else {
			setList([...list, item]);
		}
	};

	const getStatusLabel = (status: string) => {
		switch (status) {
			case "PENDING": return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Pendente</span>;
			case "ACCEPTED": return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">Aprovado</span>;
			case "DENIED": return <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">Recusado</span>;
			case "ESCALATED": return <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs">Escalonado</span>;
			case "COMPLETED": return <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">Concluído</span>;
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

	return (
		<Container>
			<div className="flex justify-between items-center mb-8">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Meus Pedidos</h1>
					<p className="text-gray-500">Solicitação de livros didáticos</p>
				</div>
				<Button onClick={() => setIsModalOpen(true)} icon={<FiPlus />} className="bg-[#6097B4] hover:bg-[#4a7a94] text-white">
					Novo Pedido
				</Button>
			</div>

			{/* List */}
			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<table className="w-full text-left">
					<thead className="bg-gray-50 border-b border-gray-200">
						<tr>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Data</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Disciplina</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Classe</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Qtd.</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Estado</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200">
						{requests && requests.length > 0 ? (
							requests.map((req) => (
								<tr
									key={req.id}
									className="hover:bg-gray-50 cursor-pointer transition-colors"
									onClick={() => navigate(`/school/requests/${req.id}`)}
								>
									<td className="px-6 py-4 text-sm text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</td>
									<td className="px-6 py-4 text-sm font-medium text-gray-900">{req.discipline.name}</td>
									<td className="px-6 py-4 text-sm text-gray-600">{req.schoolClass.name}</td>
									<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{req.quantity}</td>
									<td className="px-6 py-4 text-center">{getStatusLabel(req.status)}</td>
								</tr>
							))
						) : (
							<tr>
								<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
									Nenhum pedido encontrado.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			{/* Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 my-8">
						<div className="flex items-center gap-3 mb-6">
							<div className="p-3 bg-[#6097B4]/10 rounded-full">
								<FiClipboard className="text-[#6097B4]" size={24} />
							</div>
							<div>
								<h2 className="text-xl font-bold text-gray-900">Novo Pedido de Livros</h2>
								<p className="text-sm text-gray-500">Selecione as disciplinas e classes para solicitar</p>
							</div>
						</div>

						<form onSubmit={handleCreate} className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								{/* Disciplines */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">Disciplinas</label>
									<div className="border border-gray-200 rounded-lg p-3 max-h-60 overflow-y-auto space-y-2">
										{disciplines.map(option => (
											<label key={option.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
												<input
													type="checkbox"
													className="rounded text-[#6097B4] focus:ring-[#6097B4]"
													checked={selectedDisciplines.includes(option.id)}
													onChange={() => toggleSelection(option.id, selectedDisciplines, setSelectedDisciplines)}
												/>
												<span className="text-sm text-gray-700">{option.name}</span>
											</label>
										))}
									</div>
								</div>

								{/* Classes */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">Classes</label>
									<div className="border border-gray-200 rounded-lg p-3 max-h-60 overflow-y-auto space-y-2">
										{classes.map(option => (
											<label key={option.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
												<input
													type="checkbox"
													className="rounded text-[#6097B4] focus:ring-[#6097B4]"
													checked={selectedClasses.includes(option.id)}
													onChange={() => toggleSelection(option.id, selectedClasses, setSelectedClasses)}
												/>
												<span className="text-sm text-gray-700">{option.name}</span>
											</label>
										))}
									</div>
								</div>
							</div>

							<div className="md:w-1/3">
								<Input
									label="Quantidade por Item"
									type="number"
									placeholder="Ex: 50"
									value={quantity}
									onChange={(e) => setQuantity(e.target.value)}
									required
									fullWidth
								/>
							</div>

							<div className="bg-gray-50 p-4 rounded-lg flex items-start gap-3">
								<FiCheckCircle className="text-green-500 mt-0.5" />
								<p className="text-sm text-gray-600">
									Ao confirmar, serão gerados <strong>{selectedDisciplines.length * selectedClasses.length} pedido(s)</strong> individuais,
									cada um com <strong>{quantity || 0}</strong> livros.
								</p>
							</div>

							<div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
								<Button
									type="button"
									variant="outline"
									onClick={() => setIsModalOpen(false)}
									disabled={createBatchMutation.isPending}
								>
									Cancelar
								</Button>
								<Button
									type="submit"
									className="bg-[#6097B4] hover:bg-[#4a7a94] text-white"
									disabled={createBatchMutation.isPending}
								>
									{createBatchMutation.isPending ? 'Enviando...' : 'Enviar Pedidos'}
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</Container>
	);
}
