import { prisma } from '../../utils/prisma.utils';

export class MunicipalityDeliveryService {
	async listDeliveries(institutionId: string, status: 'pending' | 'history' = 'pending') {
		const whereInput: any = {
			OR: [
				{ destinationId: institutionId }, // Incoming to Municipality
				{ originId: institutionId } // Outgoing from Municipality
			]
		};

		if (status === 'pending') {
			whereInput.status = { in: ['IN_TRANSIT', 'DELAYED'] };
		} else {
			whereInput.status = 'DELIVERED';
		}

		const movements = await prisma.movement.findMany({
			where: whereInput,
			include: {
				lot: true,
				origin: { select: { name: true } },
				destination: { select: { name: true } }
			},
			orderBy: { createdAt: 'desc' }
		});

		return movements.map(m => ({
			id: m.id,
			code: m.code, // Código do movimento (TRK-2024-001)
			lotId: m.lot.code, // Código do lote
			origin: m.origin.name, // Frontend expects 'origin'
			destination: m.destination.name, // Nome do destino
			dateSent: m.departureDate.toLocaleDateString('pt-BR'),
			dateArrival: m.expectedArrival.toLocaleDateString('pt-BR'),
			items: `${m.quantity} itens`, // Quantidade do movimento
			status: m.status.toLowerCase(), // 'in_transit', 'delivered'
			observations: m.justification,
			// Transportation info
			driverName: m.driverName,
			vehicleModel: m.vehicleModel,
			vehiclePlate: m.vehiclePlate
		}));
	}

	async confirmDelivery(movementId: string, institutionId: string) {
		return await prisma.$transaction(async (tx) => {
			const movement = await tx.movement.findUnique({
				where: { id: movementId },
				include: { lot: true }
			});

			if (!movement) throw new Error('Entrega não encontrada');
			if (movement.destinationId !== institutionId) throw new Error('Não autorizado');
			if (movement.confirmed) throw new Error('Já entregue');

			const now = new Date();

			// 1. Update Movement
			await tx.movement.update({
				where: { id: movementId },
				data: {
					status: 'DELIVERED',
					arrivalDate: now,
					confirmed: true,
					quantityReceived: movement.quantity
				}
			});

			// 2. Update Lot Status (conditional)
			const lotMovements = await tx.movement.findMany({
				where: { lotId: movement.lotId, confirmed: false }
			});

			if (lotMovements.length === 0) {
				await tx.lot.update({
					where: { id: movement.lotId },
					data: { status: 'DISTRIBUTED' }
				});
			}

			// 3. Update LotLocation for Destination
			const destLotLoc = await tx.lotLocation.findUnique({
				where: {
					lotId_institutionId: {
						lotId: movement.lotId,
						institutionId: institutionId
					}
				}
			});

			if (destLotLoc) {
				await tx.lotLocation.update({
					where: { id: destLotLoc.id },
					data: { quantity: { increment: movement.quantity } }
				});
			} else {
				await tx.lotLocation.create({
					data: {
						lotId: movement.lotId,
						institutionId: institutionId,
						quantity: movement.quantity
					}
				});
			}

			// 4. Update Destination Stock
			const destStock = await tx.stock.upsert({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: institutionId,
						disciplineId: movement.lot.disciplineId,
						classId: movement.lot.classId
					}
				},
				update: {
					quantity: { increment: movement.quantity }
				},
				create: {
					institutionId: institutionId,
					disciplineId: movement.lot.disciplineId,
					classId: movement.lot.classId,
					quantity: movement.quantity
				}
			});

			// 5. Stock History
			await tx.stockHistory.create({
				data: {
					stockId: destStock.id,
					action: 'ENTRY',
					quantity: movement.quantity,
					origin: movement.originId,
					responsible: 'Sistema (Confirmação Municipality)',
					description: `Entrada por recebimento do lote ${movement.lot.code} (Movimentação ${movement.code})`,
					relatedId: movement.id
				}
			});

			return { message: 'Entrega confirmada e stock atualizado.' };
		});
	}
}
