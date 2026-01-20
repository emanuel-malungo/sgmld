import { useState } from "react";
import Container from "../../components/layout/school/Container";
import Input from "../../components/common/form/Input";
import { FiArchive, FiSearch, FiFilter } from "react-icons/fi";
import { useSchoolStock } from "../../hooks/school/useSchoolStock";

export default function SchoolStock() {
	const [searchTerm, setSearchTerm] = useState("");
	const { data: stocks, isLoading } = useSchoolStock(searchTerm);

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
			<div className="mb-8">
				<h1 className="text-2xl font-bold text-gray-900">Meu Stock</h1>
				<p className="text-gray-500">Inventário atualizado e confirmado de livros</p>
			</div>

			<div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4">
				<div className="flex-1">
					<Input
						placeholder="Pesquisar disciplina ou classe..."
						icon={<FiSearch size={20} />}
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						fullWidth
					/>
				</div>
				{/* Filter placeholder - could be a dropdown in future */}
				<div className="w-full md:w-auto flex items-center gap-2 text-gray-500 border border-gray-200 px-4 rounded-lg bg-gray-50">
					<FiFilter />
					<span className="text-sm">Filtrar</span>
				</div>
			</div>

			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<table className="w-full text-left">
					<thead className="bg-gray-50 border-b border-gray-200">
						<tr>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Disciplina</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Classe</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Qtd. Disponível</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Última Atualização</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200">
						{stocks && stocks.length > 0 ? (
							stocks.map((item) => (
								<tr key={item.id} className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm font-medium text-gray-900">{item.discipline.name}</td>
									<td className="px-6 py-4 text-sm text-gray-600">{item.schoolClass.name}</td>
									<td className="px-6 py-4 text-sm font-bold text-[#6097B4] text-right">{item.quantity}</td>
									<td className="px-6 py-4 text-sm text-gray-500 text-right">{new Date(item.updatedAt).toLocaleDateString()}</td>
								</tr>
							))
						) : (
							<tr>
								<td colSpan={4} className="px-6 py-8 text-center text-gray-500">
									Nenhum item encontrado no stock.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<div className="mt-4 flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded max-w-max">
				<FiArchive />
				<span>Este stock é atualizado automaticamente após a confirmação de recebimento de lotes.</span>
			</div>
		</Container>
	);
}
