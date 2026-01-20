import { prisma } from '../../utils/prisma.utils';

export class ProvinceDeliveryService {

    async listPending(institutionId: string) {
        // Find movements destined to this institution that are not confirmed (IN_TRANSIT)
        const movements = await prisma.movement.findMany({
            where: {
                destinationId: institutionId,
                confirmed: false,
                status: 'IN_TRANSIT'
            },
            include: {
                lot: {
                    include: {
                        discipline: true,
                        schoolClass: true
                    }
                },
                origin: { select: { name: true } }
            },
            orderBy: { departureDate: 'desc' }
        });

        return movements.map(mov => ({
            id: mov.id,
            code: mov.lot.code,
            origin: mov.origin.name,
            dateSent: mov.departureDate.toLocaleDateString('pt-BR'),
            dateArrival: mov.expectedArrival.toLocaleDateString('pt-BR'),
            items: `${mov.lot.quantity}x ${mov.lot.discipline.name} ${mov.lot.schoolClass.name}`,
            status: 'in_transit', // Front uses 'in_transit' or 'pending_confirmation'
            observations: null
        }));
    }

    async listHistory(institutionId: string) {
        const movements = await prisma.movement.findMany({
            where: {
                destinationId: institutionId,
                confirmed: true
            },
            include: {
                lot: {
                    include: {
                        discipline: true,
                        schoolClass: true
                    }
                },
                origin: { select: { name: true } }
            },
            orderBy: { arrivalDate: 'desc' },
            take: 20 // Limit history
        });

        return movements.map(mov => ({
            id: mov.id,
            code: mov.lot.code,
            origin: mov.origin.name,
            dateSent: mov.departureDate.toLocaleDateString('pt-BR'),
            dateArrival: mov.arrivalDate ? mov.arrivalDate.toLocaleDateString('pt-BR') : '-',
            items: `${mov.lot.quantity}x ${mov.lot.discipline.name} ${mov.lot.schoolClass.name}`,
            status: 'delivered',
            observations: null
        }));
    }

    async confirmDelivery(movementId: string, institutionId: string) {
        return await prisma.$transaction(async (tx) => {
            const movement = await tx.movement.findUnique({
                where: { id: movementId },
                include: { lot: true }
            });

            if (!movement) {
                throw new Error('Movimentação não encontrada.');
            }

            if (movement.destinationId !== institutionId) {
                throw new Error('Movimentação não destinada a esta instituição.');
            }

            if (movement.confirmed) {
                throw new Error('Movimentação já confirmada.');
            }

            const now = new Date();

            // 1. Update Movement
            await tx.movement.update({
                where: { id: movementId },
                data: {
                    confirmed: true,
                    status: 'DELIVERED',
                    arrivalDate: now,
                    quantityReceived: movement.quantity // Default to full quantity if not passed
                }
            });

            // 2. Update Lot Status (if applicable)
            // If the total distributed + in-transit matches total lot quantity, we could mark as DISTRIBUTED
            // However, with partial shipments, the lot might still be 'PENDING' until all is sent and delivered.
            // For now, let's keep it consistent with the shipment state.
            // We'll update the lot status only if all quantity is in locations (not in transit)
            const lotMovements = await tx.movement.findMany({
                where: { lotId: movement.lotId, confirmed: false }
            });

            if (lotMovements.length === 0) {
                await tx.lot.update({
                    where: { id: movement.lotId },
                    data: { status: 'DISTRIBUTED' }
                });
            }

            // 3. Update LotLocation for Destination (Increment)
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

            // 4. Update Destination Stock (Increment Global Stock)
            const destStock = await tx.stock.findUnique({
                where: {
                    institutionId_disciplineId_classId: {
                        institutionId: institutionId,
                        disciplineId: movement.lot.disciplineId,
                        classId: movement.lot.classId
                    }
                }
            });

            if (destStock) {
                await tx.stock.update({
                    where: { id: destStock.id },
                    data: { quantity: { increment: movement.quantity } }
                });
                await tx.stockHistory.create({
                    data: {
                        stockId: destStock.id,
                        action: 'ENTRY',
                        quantity: movement.quantity,
                        origin: movement.originId,
                        responsible: 'Sistema (Confirmação de Entrega)',
                        description: `Entrada por recebimento parcial do lote ${movement.lot.code} (Movimentação ${movement.code})`,
                        relatedId: movement.id
                    }
                });
            } else {
                // Create new Stock entry if first time receiving this material
                const newStock = await tx.stock.create({
                    data: {
                        institutionId: institutionId,
                        disciplineId: movement.lot.disciplineId,
                        classId: movement.lot.classId,
                        quantity: movement.quantity
                    }
                });
                await tx.stockHistory.create({
                    data: {
                        stockId: newStock.id,
                        action: 'ENTRY',
                        quantity: movement.quantity,
                        origin: movement.originId,
                        responsible: 'Sistema (Confirmação de Entrega)',
                        description: `Entrada inicial por recebimento do lote ${movement.lot.code} (Movimentação ${movement.code})`,
                        relatedId: movement.id
                    }
                });
            }

            return { message: 'Recebimento confirmado com sucesso.' };
        });
    }
}
