import Container from "../../components/layout/school/Container";
import { FiClock, FiSearch, FiPackage, FiLoader } from "react-icons/fi";
import Input from "../../components/common/form/Input";
import { useState } from "react";
import { useSchoolDeliveryHistory } from "../../hooks/school/useSchoolDelivery";

export default function SchoolDeliveryHistory() {
	const [searchTerm, setSearchTerm] = useState("");
	const { data: deliveryHistory, isLoading } = useSchoolDeliveryHistory(searchTerm);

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
				<h1 className="text-2xl font-bold text-gray-900">Histórico de Entregas</h1>
				<p className="text-gray-500">Registo permanente de todos os livros recebidos</p>
			</div>

			<div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 w-full md:w-1/2">
				<Input
					placeholder="Pesquisar por lote, disciplina ou classe..."
					icon={<FiSearch size={20} />}
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					fullWidth
				/>
			</div>

			<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<table className="w-full text-left">
					<thead className="bg-gray-50 border-b border-gray-200">
						<tr>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Lote</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Data Chegada</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Conteúdo</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Qtd.</th>
							<th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Obs.</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200">
						{deliveryHistory?.map((movement) => (
							<tr key={movement.id} className="hover:bg-gray-50">
								<td className="px-6 py-4">
									<div className="flex items-center gap-2">
										<FiPackage className="text-gray-400" />
										<span className="text-sm font-medium text-gray-900">{movement.lot?.code}</span>
									</div>
								</td>
								<td className="px-6 py-4 text-sm text-gray-600">
									<div className="flex items-center gap-2">
										<FiClock className="text-gray-400" size={14} />
										{movement.arrivalDate ? new Date(movement.arrivalDate).toLocaleDateString() : 'N/A'}
									</div>
								</td>
								<td className="px-6 py-4">
									<p className="text-sm font-medium text-gray-900">{movement.lot?.discipline?.name}</p>
									<p className="text-xs text-gray-500">{movement.lot?.schoolClass?.name}</p>
								</td>
								<td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{movement.lot?.quantity}</td>
								<td className="px-6 py-4 text-sm text-gray-500 italic max-w-xs truncate" title={movement.justification || 'Sem ocorrências'}>
									{movement.justification || 'Sem ocorrências'}
								</td>
							</tr>
						))}
					</tbody>
				</table>
				{(!deliveryHistory || deliveryHistory.length === 0) && (
					<div className="p-8 text-center text-gray-500">
						Nenhum registo encontrado.
					</div>
				)}
			</div>
		</Container>
	);
}
