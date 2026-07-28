import { prisma } from '../../utils/prisma.utils';

export class MunicipalityStockService {
	/**
	 * Get stock inventory for municipality
	 */
	async getStock(institutionId: string) {
		const stocks = await prisma.stock.findMany({
			where: {
				institutionId
			},
			include: {
				discipline: true,
				schoolClass: true,
				institution: true
			},
			orderBy: [
				{ discipline: { name: 'asc' } },
				{ schoolClass: { name: 'asc' } }
			]
		});

		return stocks.map(stock => ({
			id: stock.id,
			discipline: stock.discipline.name,
			schoolClass: stock.schoolClass.name,
			quantity: stock.quantity,
			status: stock.quantity > 0 ? 'available' : 'out_of_stock',
			lastUpdated: stock.updatedAt.toISOString()
		}));
	}

	/**
	 * Get stock history
	 */
	async getStockHistory(institutionId: string, limit: number = 50) {
		const histories = await prisma.stockHistory.findMany({
			where: {
				stock: {
					institutionId
				}
			},
			include: {
				stock: {
					include: {
						discipline: true,
						schoolClass: true
					}
				}
			},
			orderBy: {
				createdAt: 'desc'
			},
			take: limit
		});

		return histories.map(history => ({
			id: history.id,
			action: history.action,
			quantity: history.quantity,
			discipline: history.stock.discipline.name,
			schoolClass: history.stock.schoolClass.name,
			origin: history.origin,
			responsible: history.responsible,
			description: history.description,
			createdAt: history.createdAt.toISOString()
		}));
	}

	/**
	 * Get received lots (confirmed movements)
	 */
	async getReceivedLots(institutionId: string) {
		const movements = await prisma.movement.findMany({
			where: {
				destinationId: institutionId,
				status: 'DELIVERED',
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
			orderBy: {
				arrivalDate: 'desc'
			},
			take: 100
		});

		return movements.map(m => ({
			id: m.id,
			lotCode: m.lot.code,
			trackingCode: m.code,
			origin: m.origin.name,
			discipline: m.lot.discipline.name,
			schoolClass: m.lot.schoolClass.name,
			quantity: m.lot.quantity,
			departureDate: m.departureDate.toISOString(),
			arrivalDate: m.arrivalDate?.toISOString(),
			createdAt: m.createdAt.toISOString()
		}));
	}
}

export const municipalityStockService = new MunicipalityStockService();
