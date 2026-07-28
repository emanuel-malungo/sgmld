import { useState } from "react";
import Button from "../../components/common/form/Button";
import Input from "../../components/common/form/Input";
import Container from "../../components/layout/school/Container";
import { FiPackage, FiCheckCircle, FiAlertTriangle, FiX, FiLoader } from "react-icons/fi";
import { useSchoolPendingDeliveries, useConfirmDelivery } from "../../hooks/school/useSchoolDelivery";
import type { Movement } from "../../types/ministry/movement.types";

export default function SchoolDeliveries() {
	const { data: movements, isLoading } = useSchoolPendingDeliveries();
	const confirmDeliveryMutation = useConfirmDelivery();

	const [selectedMovement, setSelectedMovement] = useState<Movement | null>(null);
	const [observation, setObservation] = useState("");
	const [hasIssues, setHasIssues] = useState(false);

	const handleConfirm = () => {
		if (!selectedMovement) return;

		confirmDeliveryMutation.mutate(
			{
				movementId: selectedMovement.id,
				data: {
					hasIssues,
					observation: hasIssues ? observation : undefined,
				},
			},
			{
				onSuccess: () => {
					setSelectedMovement(null);
					setObservation("");
					setHasIssues(false);
				},
			}
		);
	};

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
				<h1 className="text-2xl font-bold text-gray-900">Recebimento de Lotes</h1>
				<p className="text-gray-500">Confirme a chegada física dos livros para atualizar o stock</p>
				<div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200 flex gap-3 text-sm text-amber-800">
					<FiAlertTriangle className="shrink-0 mt-0.5" />
					<p><strong>Atenção:</strong> Sem a confirmação nesta tela, os livros não estarão disponíveis no sistema de stock da escola.</p>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{movements?.map(movement => (
					<div key={movement.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
						<div className="flex justify-between items-start mb-4">
							<span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded">{movement.lot?.code}</span>
							<span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">Aguardando</span>
						</div>
						<h3 className="font-bold text-gray-900 text-lg mb-1">{movement.lot?.discipline?.name}</h3>
						<p className="text-gray-600 mb-4">{movement.lot?.schoolClass?.name}</p>

						<div className="flex justify-between items-center py-4 border-t border-gray-100 mb-4">
							<div>
								<p className="text-xs text-gray-500">Quantidade</p>
								<p className="font-bold text-gray-900">{movement.lot?.quantity}</p>
							</div>
							<div className="text-right">
								<p className="text-xs text-gray-500">Chegada</p>
								<p className="font-medium text-gray-900">
									{movement.arrivalDate ? new Date(movement.arrivalDate).toLocaleDateString() : 'N/A'}
								</p>
							</div>
						</div>

						<Button
							fullWidth
							onClick={() => setSelectedMovement(movement)}
							className="bg-[#6097B4] hover:bg-[#4a7a94] text-white"
						>
							Confirmar Recebimento
						</Button>
					</div>
				))}

				{(!movements || movements.length === 0) && (
					<div className="col-span-full py-12 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
						<FiPackage className="mx-auto text-4xl mb-3 text-gray-300" />
						<p>Nenhum lote pendente de confirmação.</p>
					</div>
				)}
			</div>

			{/* Modal */}
			{selectedMovement && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
						<div className="flex justify-between items-center mb-6">
							<h2 className="text-xl font-bold text-gray-900">Confirmar Lote</h2>
							<button onClick={() => setSelectedMovement(null)} className="text-gray-400 hover:text-gray-600">
								<FiX size={24} />
							</button>
						</div>

						<div className="mb-6 p-4 bg-gray-50 rounded-lg">
							<p className="font-medium text-gray-900">{selectedMovement.lot?.discipline?.name}</p>
							<p className="text-sm text-gray-500">{selectedMovement.lot?.schoolClass?.name} • {selectedMovement.lot?.quantity} unidades</p>
						</div>

						<div className="space-y-4 mb-6">
							<label className="flex items-center gap-2 cursor-pointer">
								<input
									type="checkbox"
									checked={hasIssues}
									onChange={(e) => setHasIssues(e.target.checked)}
									className="rounded text-red-500 focus:ring-red-500"
								/>
								<span className="text-sm text-gray-700">Houve problemas (caixas danificadas, quantidade incorreta)</span>
							</label>

							{hasIssues && (
								<Input
									label="Observações"
									placeholder="Descreva o problema encontrado..."
									value={observation}
									onChange={(e) => setObservation(e.target.value)}
									required
								/>
							)}
						</div>

						<div className="flex gap-3">
							<Button variant="outline" fullWidth onClick={() => setSelectedMovement(null)}>
								Cancelar
							</Button>
							<Button
								fullWidth
								onClick={handleConfirm}
								disabled={confirmDeliveryMutation.isPending}
								className={hasIssues ? "bg-amber-600 hover:bg-amber-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"}
								icon={<FiCheckCircle />}
							>
								{confirmDeliveryMutation.isPending ? "Confirmando..." : hasIssues ? "Confirmar com Ressalvas" : "Confirmar Tudo OK"}
							</Button>
						</div>
					</div>
				</div>
			)}
		</Container>
	);
}
