import { useState } from "react";
import Button from "../../../components/common/form/Button";
import Input from "../../../components/common/form/Input";
import { FiPlus, FiSearch, FiEdit2, FiCheck, FiX, FiLoader } from "react-icons/fi";
import { useSchoolClassManagement } from "../../../hooks/ministry/useCatalog";
import type { SchoolClass } from "../../../types/ministry/catalog.types";
import { toastError, toastSuccess } from "../../../utils/toast.utils";

export default function Classes() {
	const [page, setPage] = useState(1);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingItem, setEditingItem] = useState<SchoolClass | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Form State
	const [name, setName] = useState("");
	const [searchTerm, setSearchTerm] = useState("");

	const {
		classes,
		isLoading,
		pagination,
		createClass,
		updateClass,
		toggleStatus,
	} = useSchoolClassManagement({
		page,
		limit: 10,
		search: searchTerm,
	});

	const handleOpenModal = (item?: SchoolClass) => {
		if (item) {
			setEditingItem(item);
			setName(item.name);
		} else {
			setEditingItem(null);
			setName("");
		}
		setIsModalOpen(true);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!name) return;

		setIsSubmitting(true);
		try {
			if (editingItem) {
				await updateClass({ id: editingItem.id, data: { name } });
				toastSuccess("Classe atualizada com sucesso!");
			} else {
				await createClass({ name });
				toastSuccess("Classe criada com sucesso!");
			}
			setIsModalOpen(false);
			setName("");
			setEditingItem(null);
		} catch (error: any) {
			console.error("Failed to save class", error);
			const errorMessage = error.response?.data?.message || error.message || "Erro ao salvar classe.";
			toastError(errorMessage);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleToggleStatus = async (id: string) => {
		try {
			await toggleStatus(id);
		} catch (error) {
			console.error("Failed to toggle status", error);
		}
	};

	return (
		<div>
			{/* Actions Bar */}
			<div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
				<div className="w-full md:w-96">
					<Input
						placeholder="Pesquisar classe..."
						icon={<FiSearch size={20} />}
						value={searchTerm}
						onChange={(e) => {
							setSearchTerm(e.target.value);
							setPage(1);
						}}
						fullWidth
					/>
				</div>
				<Button
					onClick={() => handleOpenModal()}
					icon={<FiPlus size={20} />}
				>
					Nova Classe
				</Button>
			</div>

			{/* Table */}
			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-gray-50 border-b border-gray-200">
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Nome</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Estado</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Ações</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-200">
							{isLoading ? (
								<tr>
									<td colSpan={3} className="px-6 py-8 text-center text-gray-500">
										<div className="flex justify-center items-center gap-2">
											<FiLoader className="animate-spin" /> Carregando...
										</div>
									</td>
								</tr>
							) : classes.length === 0 ? (
								<tr>
									<td colSpan={3} className="px-6 py-8 text-center text-gray-500">
										Nenhuma classe encontrada.
									</td>
								</tr>
							) : (
								classes.map((item) => (
									<tr key={item.id} className="hover:bg-gray-50 transition-colors">
										<td className="px-6 py-4 text-sm font-medium text-gray-900">{item.name}</td>
										<td className="px-6 py-4">
											<span className={`px-2 py-1 rounded-full text-xs font-medium 
												${item.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
												{item.status === 'ACTIVE' ? "Ativa" : "Inativa"}
											</span>
										</td>
										<td className="px-6 py-4 text-right space-x-2">
											<button
												onClick={() => handleToggleStatus(item.id)}
												className={`p-1.5 rounded-lg transition-colors ${item.status === 'ACTIVE'
													? 'text-green-600 hover:bg-green-50'
													: 'text-red-600 hover:bg-red-50'
													}`}
												title={item.status === 'ACTIVE' ? "Desativar" : "Ativar"}
											>
												{item.status === 'ACTIVE' ? <FiCheck size={18} /> : <FiX size={18} />}
											</button>
											<button
												onClick={() => handleOpenModal(item)}
												className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
												title="Editar"
											>
												<FiEdit2 size={18} />
											</button>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>

				{/* Pagination */}
				{pagination && pagination.totalPages > 1 && (
					<div className="flex justify-end p-4 border-t border-gray-200 gap-2">
						<Button
							variant="outline"
							disabled={page === 1}
							onClick={() => setPage(p => Math.max(1, p - 1))}
						>
							Anterior
						</Button>
						<span className="flex items-center px-2 text-sm text-gray-600">
							Página {pagination.page} de {pagination.totalPages}
						</span>
						<Button
							variant="outline"
							disabled={page === pagination.totalPages}
							onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
						>
							Próxima
						</Button>
					</div>
				)}
			</div>

			{/* Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-4">
							{editingItem ? "Editar Classe" : "Nova Classe"}
						</h2>

						<form onSubmit={handleSubmit} className="space-y-4">
							<Input
								label="Nome da Classe"
								placeholder="Ex: 7ª Classe"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
								fullWidth
							/>

							<div className="flex justify-end gap-3 mt-6">
								<Button
									type="button"
									variant="outline"
									onClick={() => setIsModalOpen(false)}
									disabled={isSubmitting}
								>
									Cancelar
								</Button>
								<Button type="submit" disabled={isSubmitting}>
									{isSubmitting ? (
										<><FiLoader className="animate-spin mr-2" /> Salvando...</>
									) : (
										editingItem ? "Salvar" : "Criar"
									)}
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}
