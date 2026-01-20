import { prisma } from '../../utils/prisma.utils';

export class MunicipalityDashboardService {
	async getStats(institutionId: string) {
		// 1. Total Schools
		const totalSchools = await prisma.institution.count({
			where: {
				parentId: institutionId,
				type: 'SCHOOL'
			}
		});

		// 2. Pending Requests (Outgoing: Municipality -> Province) or Incoming (School -> Municipality)?
		// Dashboard says "Pedidos Pendentes". In Requests.tsx it was "Pedidos das Escolas".
		// So it's Incoming Requests from Schools.
		// Also need to get Schools IDs first.
		const children = await prisma.institution.findMany({
			where: { parentId: institutionId, type: 'SCHOOL' },
			select: { id: true }
		});
		const childrenIds = children.map(c => c.id);

		const pendingRequests = await prisma.request.count({
			where: {
				requesterId: { in: childrenIds },
				status: 'PENDING'
			}
		});

		// 3. Lots In Transit (Incoming: Province -> Municipality)
		// Movement destined to Municipality with status IN_TRANSIT
		const lotsInTransit = await prisma.movement.count({
			where: {
				destinationId: institutionId,
				status: 'IN_TRANSIT'
			}
		});

		// 4. Municipal Stock (Total Items)
		const stockItems = await prisma.stock.aggregate({
			where: { institutionId },
			_sum: { quantity: true }
		});

		// 5. Recent Alerts (Top 5)
		const alerts = await prisma.alert.findMany({
			where: {
				OR: [
					{ stock: { institutionId } },
					{ request: { requesterId: institutionId } },
					{ movement: { OR: [{ originId: institutionId }, { destinationId: institutionId }] } },
					// Lotes relacionados: onde originId é a instituição OU onde há LotLocation para esta instituição
					{ lot: { originId: institutionId } },
					{ lot: { locations: { some: { institutionId } } } }
				]
			},
			orderBy: { createdAt: 'desc' },
			take: 2,
			select: {
				id: true,
				type: true,
				severity: true,
				source: true,
				message: true,
				createdAt: true,
				resolved: true
			}
		});

		return {
			totalSchools,
			pendingRequests,
			lotsInTransit,
			totalStock: stockItems._sum.quantity || 0,
			recentAlerts: alerts
		};
	}
}

