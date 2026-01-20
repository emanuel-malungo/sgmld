import { prisma } from '../../utils/prisma.utils';

export class SchoolTrackingService {
	/**
	 * List movements/tracking for a school
	 * Shows movements where school is the destination
	 */
	async listMovements(schoolId: string) {
		// Validate school
		const school = await prisma.institution.findUnique({
			where: { id: schoolId }
		});

		if (!school || school.type !== 'SCHOOL') {
			throw new Error('Apenas escolas podem acessar este recurso.');
		}

		// Get movements where school is destination
		// Show IN_TRANSIT and DELIVERED (not yet confirmed)
		const movements = await prisma.movement.findMany({
			where: {
				destinationId: schoolId,
				status: {
					in: ['IN_TRANSIT', 'DELIVERED']
				}
			},
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				},
				origin: true,
				destination: true
			},
			orderBy: { createdAt: 'desc' }
		});

		return movements;
	}

	/**
	 * Get movement detail with tracking timeline
	 */
	async getMovementDetail(movementId: string, schoolId: string) {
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

		// Verify school is the destination
		if (movement.destinationId !== schoolId) {
			throw new Error('Acesso negado. Esta movimentação não pertence a esta escola.');
		}

		return movement;
	}
}
