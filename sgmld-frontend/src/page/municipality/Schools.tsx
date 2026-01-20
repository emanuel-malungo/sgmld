import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import {
	HiOutlineBuildingLibrary,
	HiOutlineMagnifyingGlass
} from "react-icons/hi2";

import Container from "../../components/layout/municipality/Container"
import { useSchools } from "../../hooks/municipality/useSchools";

export default function Schools() {
	const { schools, isLoading, search, setSearch } = useSchools();

	return (
		<Container>
			<HeaderPage
				title="Gestão de Escolas"
				subtitle="Visualize e gerencie as escolas do município"
				breadcrumbs={[{ label: "Município" }, { label: "Escolas" }]}
				icon={<HiOutlineBuildingLibrary size={24} />}
			/>

			<div className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
				<div className="relative w-full max-w-md">
					<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
						<HiOutlineMagnifyingGlass className="h-5 w-5 text-gray-400" />
					</div>
					<input
						type="text"
						className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
						placeholder="Pesquisar por nome da escola..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</div>
				<div className="text-sm text-gray-500">
					Total: <strong>{schools.length}</strong> escolas encontradas
				</div>
			</div>

			<Card padding="none">
				{isLoading ? (
					<div className="p-8 text-center text-gray-500">Carregando escolas...</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
									<th className="px-6 py-4">Código</th>
									<th className="px-6 py-4">Nome da Escola</th>
									<th className="px-6 py-4">Nível de Stock</th>
									<th className="px-6 py-4 text-center">Pedidos Pendentes</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{schools.length > 0 ? (
									schools.map((school) => (
										<tr key={school.id} className="hover:bg-gray-50 transition-colors">
											<td className="px-6 py-4 text-sm font-medium text-gray-900">
												{school.code}
											</td>
											<td className="px-6 py-4 text-sm text-gray-700">
												{school.name}
											</td>
											<td className="px-6 py-4">
												<span
													className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${school.stockLevel === "Bom"
														? "bg-green-100 text-green-800"
														: school.stockLevel === "Médio"
															? "bg-blue-100 text-blue-800"
															: school.stockLevel === "Baixo"
																? "bg-yellow-100 text-yellow-800"
																: "bg-red-100 text-red-800"
														}`}
												>
													{school.stockLevel}
												</span>
											</td>
											<td className="px-6 py-4 text-center">
												{school.pendingRequests > 0 ? (
													<span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-red-500 rounded-full">
														{school.pendingRequests}
													</span>
												) : (
													<span className="text-sm text-gray-400">-</span>
												)}
											</td>
										</tr>
									))
								) : (
									<tr>
										<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
											Nenhuma escola encontrada.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				)}
			</Card>
		</Container>
	);
}
