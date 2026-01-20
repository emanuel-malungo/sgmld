import HeaderPage from "../../components/common/HeaderPage";
import Card from "../../components/common/Card";
import Container from "../../components/layout/province/Container";
import {
	HiOutlineBuildingOffice,
	HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { useInstitutions } from "../../hooks/ministry/useInstitution";
import { useAuth } from "../../hooks/useAuth";

export default function Municipalities() {
	const { user } = useAuth();

	// Fetch municipalities that belong to the current province (user.institution.id)
	const { data, isLoading, isError } = useInstitutions({
		type: 'MUNICIPAL',
		parentId: user?.institution.id,
		page: 1,
		limit: 100, // Fetch all for now
	});

	const municipalities = data?.data || [];

	if (isLoading) {
		return (
			<Container>
				<HeaderPage
					title="Gestão de Municípios"
					subtitle="Acompanhe a situação dos municípios da província"
					breadcrumbs={[{ label: "Província" }, { label: "Municípios" }]}
					icon={<HiOutlineBuildingOffice size={24} />}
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
					title="Gestão de Municípios"
					subtitle="Acompanhe a situação dos municípios da província"
					breadcrumbs={[{ label: "Província" }, { label: "Municípios" }]}
					icon={<HiOutlineBuildingOffice size={24} />}
				/>
				<div className="flex flex-col items-center justify-center h-64 text-red-600">
					<HiOutlineExclamationCircle size={48} className="mb-2" />
					<p>Erro ao carregar municípios. Tente novamente mais tarde.</p>
				</div>
			</Container>
		);
	}

	return (
		<Container>
			<HeaderPage
				title="Gestão de Municípios"
				subtitle="Acompanhe a situação dos municípios da província"
				breadcrumbs={[{ label: "Província" }, { label: "Municípios" }]}
				icon={<HiOutlineBuildingOffice size={24} />}
			/>

			<Card padding="none">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse">
						<thead>
							<tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
								<th className="px-6 py-4">Nome do Município</th>
								<th className="px-6 py-4 text-center">Total de Escolas</th>
								<th className="px-6 py-4">Estado do Stock</th>
								<th className="px-6 py-4 text-center">Pedidos Pendentes</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-100">
							{municipalities.length > 0 ? (
								municipalities.map((municipality) => (
									<tr key={municipality.id} className="hover:bg-gray-50 transition-colors">
										<td className="px-6 py-4 text-sm font-medium text-gray-900">
											{municipality.name}
										</td>
										<td className="px-6 py-4 text-sm text-gray-700 text-center">
											{/* Placeholder for schools count - need backend support or separate query */}
											{municipality.children?.length || '-'}
										</td>
										<td className="px-6 py-4">
											{/* Placeholder for stock status logic */}
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
												Indisponível
											</span>
										</td>
										<td className="px-6 py-4 text-center">
											<span className="text-sm text-gray-400">-</span>
										</td>
									</tr>
								))
							) : (
								<tr>
									<td colSpan={5} className="px-6 py-8 text-center text-gray-500">
										Nenhum município encontrado.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</Card>
		</Container>
	);
}
