import { useState } from "react";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Select from "../../components/common/form/Select";
import { FiHome, FiPlus, FiLoader } from "react-icons/fi";
import useInstitutionManagement from "../../hooks/ministry/useInstitution";
import type { Institution, CreateInstitutionData } from "../../types/ministry/institution.types";
import type { InstitutionType } from "../../types/auth.types";
import { toastSuccess, toastError } from "../../utils/toast.utils";

export default function InstitutionsMinistry() {
	// Hooks
	const [page, setPage] = useState(1);

	const {
		institutions,
		meta,
		isLoading,
		createInstitution,
		isCreating,
	} = useInstitutionManagement({
		page,
		limit: 10,
	});

	// Buscar todas as instituições para seleção de pais (sem paginação)
	const allInstitutionsQuery = useInstitutionManagement({
		page: 1,
		limit: 1000,
	});

	const [isModalOpen, setIsModalOpen] = useState(false);

	// Form State
	const [name, setName] = useState("");
	const [type, setType] = useState<InstitutionType | "">("");
	const [parentId, setParentId] = useState("");

	// Derived State for Parent Options
	const getParentOptions = () => {
		const allInstitutions = allInstitutionsQuery.institutions || [];
		let validParents: Institution[] = [];
		switch (type) {
			case "PROVINCIAL":
				validParents = allInstitutions.filter(i => i.type === "MINISTRY");
				break;
			case "MUNICIPAL":
				validParents = allInstitutions.filter(i => i.type === "PROVINCIAL");
				break;
			case "SCHOOL":
				validParents = allInstitutions.filter(i => i.type === "MUNICIPAL");
				break;
			default:
				validParents = [];
		}
		return validParents.map(i => ({ value: i.id, label: i.name }));
	};

	const handleCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!name || !type) return;

		try {
			const createData: CreateInstitutionData = {
				name,
				type: type as InstitutionType,
				parentId: parentId || undefined,
			};

			await createInstitution(createData);
			setIsModalOpen(false);
			resetForm();
			toastSuccess("Instituição criada com sucesso!");
		} catch (error: any) {
			console.error(error);
			toastError("Erro ao criar instituição: " + (error.response?.data?.message || "Erro desconhecido"));
		}
	};

	const resetForm = () => {
		setName("");
		setType("");
		setParentId("");
	};

	const getTypeLabel = (type: InstitutionType) => {
		switch (type) {
			case "MINISTRY": return "Ministério";
			case "PROVINCIAL": return "Delegação Provincial";
			case "MUNICIPAL": return "Delegação Municipal";
			case "SCHOOL": return "Escola";
			default: return type;
		}
	};

	const getParentName = (parentId: string | null | undefined) => {
		if (!parentId) return "-";
		const parent = allInstitutionsQuery.institutions.find(i => i.id === parentId);
		return parent ? parent.name : "Desconhecido";
	};

	return (
		<Container>
			<HeaderPage
				title="Cadastro de Instituições"
				subtitle="Gestão da estrutura hierárquica do sistema"
				icon={<FiHome size={28} />}
			/>

			{/* Actions Bar */}
			<div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
				<div className="w-full md:w-96">
					{/* Busca removida - usar filtro por tipo se necessário */}
				</div>
				<Button
					onClick={() => setIsModalOpen(true)}
					icon={<FiPlus size={20} />}
				>
					Nova Instituição
				</Button>
			</div>

			{/* Table */}
			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-gray-50 border-b border-gray-200">
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Nome</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Tipo</th>
								<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Instituição Superior</th>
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
							) : institutions.length === 0 ? (
								<tr>
									<td colSpan={3} className="px-6 py-8 text-center text-gray-500">
										Nenhuma instituição encontrada.
									</td>
								</tr>
							) : (
								institutions.map((inst) => (
									<tr key={inst.id} className="hover:bg-gray-50 transition-colors">
										<td className="px-6 py-4 text-sm font-medium text-gray-900">{inst.name}</td>
										<td className="px-6 py-4 text-sm text-gray-600">
											<span className={`px-2 py-1 rounded-full text-xs font-medium 
												${inst.type === 'MINISTRY' ? 'bg-purple-100 text-purple-700' :
													inst.type === 'PROVINCIAL' ? 'bg-blue-100 text-blue-700' :
														inst.type === 'MUNICIPAL' ? 'bg-green-100 text-green-700' :
															'bg-gray-100 text-gray-700'}`}>
												{getTypeLabel(inst.type)}
											</span>
										</td>
										<td className="px-6 py-4 text-sm text-gray-600">
											{inst.parent?.name || getParentName(inst.parentId)}
										</td>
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

			{/* Create Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-4">Nova Instituição</h2>

						<form onSubmit={handleCreate} className="space-y-4">
							<Input
								label="Nome da Instituição"
								placeholder="Ex: Escola nº 123"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
								fullWidth
							/>

							<Select
								label="Tipo de Instituição"
								value={type}
								onChange={(e) => {
									setType(e.target.value as InstitutionType);
									setParentId(""); // Reset parent when type changes
								}}
								options={[
									{ value: "PROVINCIAL", label: "Delegação Provincial" },
									{ value: "MUNICIPAL", label: "Delegação Municipal" },
									{ value: "SCHOOL", label: "Escola" },
								]}
								required
								fullWidth
							/>

							{type && type !== "MINISTRY" && (
								<Select
									label="Instituição Superior"
									value={parentId}
									onChange={(e) => setParentId(e.target.value)}
									options={getParentOptions()}
									required
									fullWidth
									placeholder={type === "PROVINCIAL" ? "Selecione o Ministério" : "Selecione a instituição superior"}
								/>
							)}

							<div className="flex justify-end gap-3 mt-6">
								<Button
									type="button"
									variant="outline"
									onClick={() => setIsModalOpen(false)}
									disabled={isCreating}
								>
									Cancelar
								</Button>
								<Button type="submit" disabled={isCreating}>
									{isCreating ? (
										<><FiLoader className="animate-spin mr-2" /> Salvando...</>
									) : (
										"Criar Instituição"
									)}
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</Container>
	);
}
