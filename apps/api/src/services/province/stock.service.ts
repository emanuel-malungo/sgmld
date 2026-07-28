import { prisma } from '../../utils/prisma.utils';

export class ProvinceStockService {

    async listStock(institutionId: string) {
        const stocks = await prisma.stock.findMany({
            where: { institutionId: institutionId },
            include: {
                discipline: { select: { name: true } },
                schoolClass: { select: { name: true } }
            },
            orderBy: { discipline: { name: 'asc' } }
        });

        const LOW_STOCK_THRESHOLD = 500;

        return stocks.map(stock => {
            let status = 'available';
            if (stock.quantity === 0) {
                status = 'out_of_stock';
            } else if (stock.quantity < LOW_STOCK_THRESHOLD) {
                status = 'low';
            }

            return {
                id: stock.id,
                discipline: stock.discipline.name, // Changed from 'item' to match municipal
                schoolClass: stock.schoolClass.name, // Changed from 'class' to match municipal
                quantity: stock.quantity,
                status: status,
                lastUpdated: stock.updatedAt.toISOString() // Changed from 'lastReceived'
            };
        });
    }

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
