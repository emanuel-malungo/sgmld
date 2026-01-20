import { prisma } from '../../utils/prisma.utils';

export const getDashboardStats = async (provinceId: string) => {
    const [
        totalMunicipalities,
        pendingRequests,
        inTransitLots,
        stockAggregate
    ] = await Promise.all([
        prisma.institution.count({
            where: {
                type: 'MUNICIPAL', // Adjusted to match schema enum
                parentId: provinceId
            }
        }),
        prisma.request.count({
            where: {
                requester: { parentId: provinceId },
                status: 'PENDING'
            }
        }),
        prisma.movement.count({
            where: {
                destinationId: provinceId,
                status: 'IN_TRANSIT'
            }
        }),
        prisma.stock.aggregate({
            where: { institutionId: provinceId },
            _sum: { quantity: true }
        })
    ]);

    return {
        totalMunicipalities,
        pendingRequests,
        inTransitLots,
        totalStock: stockAggregate._sum.quantity || 0
    };
};

export const getDistributionChartData = async (provinceId: string) => {
    // Buscar todos os municípios desta província
    const municipalities = await prisma.institution.findMany({
        where: {
            parentId: provinceId,
            type: 'MUNICIPAL'
        },
        select: {
            id: true,
            name: true
        }
    });

    // Para cada município, agregamos as movimentações por estado
    const data = await Promise.all(municipalities.map(async (mun) => {
        const [delivered, inTransit, delayed] = await Promise.all([
            prisma.movement.count({
                where: {
                    destinationId: mun.id,
                    status: 'DELIVERED'
                }
            }),
            prisma.movement.count({
                where: {
                    destinationId: mun.id,
                    status: 'IN_TRANSIT'
                }
            }),
            prisma.movement.count({
                where: {
                    destinationId: mun.id,
                    status: 'DELAYED'
                }
            })
        ]);

        return {
            name: mun.name,
            delivered,
            inTransit,
            delayed,
            total: delivered + inTransit + delayed
        };
    }));

    // Retornar apenas municípios que tiveram alguma movimentação para não poluir o gráfico
    // Ou retornar todos se preferir, mas filtrar os zeros ajuda na legibilidade
    return data.filter(d => d.total > 0).sort((a, b) => b.total - a.total).slice(0, 10);
};
