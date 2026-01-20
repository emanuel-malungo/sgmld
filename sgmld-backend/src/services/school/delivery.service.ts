import { prisma } from '../../utils/prisma.utils';

interface ConfirmDeliveryInput {
	hasIssues?: boolean;
	observation?: string;
}

export class SchoolDeliveryService {
	/**
	 * List pending deliveries for a school
	 * Shows movements in transit, delayed, or delivered but not confirmed yet
	 */
	async listPendingDeliveries(schoolId: string) {
		// Validate school
		const school = await prisma.institution.findUnique({
			where: { id: schoolId }
		});

		if (!school || school.type !== 'SCHOOL') {
			throw new Error('Apenas escolas podem acessar este recurso.');
		}

		// Get movements where school is destination and not confirmed yet
		const movements = await prisma.movement.findMany({
			where: {
				destinationId: schoolId,
				status: { in: ['IN_TRANSIT', 'DELAYED', 'DELIVERED'] },
				confirmed: false
			},
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				},
				origin: true
			},
			orderBy: { departureDate: 'desc' }
		});

		return movements;
	}

	/**
	 * Confirm delivery receipt
	 * Following business rule 8.2: Stock only updates AFTER confirmation
	 */
	async confirmDelivery(movementId: string, schoolId: string, data: ConfirmDeliveryInput) {
		// Get movement with lot details
		const movement = await prisma.movement.findUnique({
			where: { id: movementId },
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				},
				origin: true,
				destination: true
			}
		});

		if (!movement) {
			throw new Error('Movimentação não encontrada.');
		}

		// Verify school is the destination (business rule 9.2)
		if (movement.destinationId !== schoolId) {
			throw new Error('Apenas o destino pode confirmar o recebimento.');
		}

		// Verify movement is not confirmed yet
		if (movement.confirmed) {
			throw new Error('Esta movimentação já foi confirmada.');
		}

		// Verify movement is in valid status (IN_TRANSIT, DELAYED, or DELIVERED)
		if (!['IN_TRANSIT', 'DELAYED', 'DELIVERED'].includes(movement.status)) {
			throw new Error('Movimentação não pode ser confirmada neste status.');
		}

		// Start transaction to update movement and stock atomically
		const result = await prisma.$transaction(async (tx) => {
			const now = new Date();
			// 1. Mark movement as confirmed and delivered
			const updatedMovement = await tx.movement.update({
				where: { id: movementId },
				data: {
					status: 'DELIVERED',
					confirmed: true,
					arrivalDate: now,
					justification: data.hasIssues ? data.observation : null,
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

			// 3. Update LotLocation for School
			const destLotLoc = await tx.lotLocation.findUnique({
				where: {
					lotId_institutionId: {
						lotId: movement.lotId,
						institutionId: schoolId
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
						institutionId: schoolId,
						quantity: movement.quantity
					}
				});
			}

			// 4. Update Destination Stock
			const destStock = await tx.stock.upsert({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: schoolId,
						disciplineId: movement.lot.disciplineId,
						classId: movement.lot.classId
					}
				},
				update: {
					quantity: { increment: movement.quantity }
				},
				create: {
					institutionId: schoolId,
					disciplineId: movement.lot.disciplineId,
					classId: movement.lot.classId,
					quantity: movement.quantity
				}
			});

			// 5. Create stock history entry
			await tx.stockHistory.create({
				data: {
					stockId: destStock.id,
					action: 'ENTRY',
					quantity: movement.quantity,
					origin: movement.origin.name,
					responsible: 'Sistema',
					description: `Recebimento confirmado do lote ${movement.lot.code} (Movimentação ${movement.code})${data.hasIssues ? ' (com ressalvas)' : ''}`,
					relatedId: movementId
				}
			});

			return updatedMovement;
		});

		return result;
	}

	/**
	 * Get delivery history for a school
	 * Shows all confirmed deliveries
	 */
	async getDeliveryHistory(schoolId: string, search?: string) {
		// Validate school
		const school = await prisma.institution.findUnique({
			where: { id: schoolId }
		});

		if (!school || school.type !== 'SCHOOL') {
			throw new Error('Apenas escolas podem acessar este recurso.');
		}

		const where: any = {
			destinationId: schoolId,
			confirmed: true
		};

		// Add search filter
		if (search) {
			where.OR = [
				{ code: { contains: search, mode: 'insensitive' } },
				{ lot: { code: { contains: search, mode: 'insensitive' } } },
				{ lot: { discipline: { name: { contains: search, mode: 'insensitive' } } } },
				{ lot: { schoolClass: { name: { contains: search, mode: 'insensitive' } } } }
			];
		}

		const deliveries = await prisma.movement.findMany({
			where,
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				},
				origin: true
			},
			orderBy: { arrivalDate: 'desc' }
		});

		return deliveries;
	}
}
