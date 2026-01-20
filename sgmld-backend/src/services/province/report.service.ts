import { prisma } from '../../utils/prisma.utils';

export class ProvinceReportService {
    async getReportStats(provinceId: string) {
        // 1. Distribution by Municipality (Top 5 based on stock count)
        // Municipalities are children of the Province (provinceId)
        const municipalities = await prisma.institution.findMany({
            where: {
                parentId: provinceId,
                type: 'MUNICIPAL',
            },
            include: {
                stocks: true
            }
        });

        // Debug log
        // console.log(`Found ${municipalities.length} municipalities for province ${provinceId}`);

        const municipalityDistribution = municipalities.map(m => ({
            name: m.name,
            value: m.stocks.reduce((acc, stock) => acc + stock.quantity, 0)
        })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

        const totalStock = municipalityDistribution.reduce((acc, curr) => acc + curr.value, 0);
        const municipalityDistributionWithPercentage = municipalityDistribution.map(m => ({
            ...m,
            percentage: totalStock > 0 ? Math.round((m.value / totalStock) * 100) : 0
        }));


        // 2. Request Stats
        // Requests can come from Municipalities (parentId = provinceId) OR Schools (parent.parentId = provinceId)
        const requests = await prisma.request.groupBy({
            by: ['status'],
            where: {
                OR: [
                    {
                        requester: {
                            parentId: provinceId
                        }
                    },
                    {
                        requester: {
                            parent: {
                                parentId: provinceId
                            }
                        }
                    }
                ]
            },
            _count: {
                id: true
            }
        });

        const totalRequests = requests.reduce((acc, curr) => acc + (curr._count.id || 0), 0);
        
        // Map DB statuses to Frontend statuses
        const statusMap: Record<string, string> = {
            'ACCEPTED': 'APPROVED',
            'DENIED': 'REJECTED',
            'COMPLETED': 'DELIVERED',
            'PENDING': 'PENDING'
        };

        const requestStatsRaw = requests.map(r => ({
            status: statusMap[r.status] || r.status,
            count: r._count.id || 0
        }));

        // Group by new status names (in case multiple DB statuses map to same frontend status)
        const requestStatsMap = new Map<string, number>();
        requestStatsRaw.forEach(item => {
            const current = requestStatsMap.get(item.status) || 0;
            requestStatsMap.set(item.status, current + item.count);
        });

        const requestStats = Array.from(requestStatsMap.entries()).map(([status, count]) => ({
            status,
            count,
            percentage: totalRequests > 0 ? Math.round((count / totalRequests) * 100) : 0
        }));

        const fulfilled = requestStats.find(r => r.status === 'DELIVERED' || r.status === 'APPROVED')?.count || 0;
        const fulfillmentRate = totalRequests > 0 ? (fulfilled / totalRequests) * 100 : 0;


        // 3. Executive Summary
        // Movements this month (From Province OR From/To Municipalities of this province)
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        // Count movements involving this province or its municipalities
        const movements = await prisma.movement.count({
            where: {
                OR: [
                    { originId: provinceId },
                    { destinationId: provinceId },
                    { origin: { parentId: provinceId } }, // From Municipality
                    { destination: { parentId: provinceId } } // To Municipality
                ],
                createdAt: {
                    gte: startOfMonth
                }
            }
        });

        // Alerts (Low stock in province warehouse)
        const lowStockCount = await prisma.stock.count({
            where: {
                institutionId: provinceId,
                quantity: {
                    lte: 10 // Threshold
                }
            }
        });

        return {
            municipalityDistribution: municipalityDistributionWithPercentage,
            requestStats: requestStats,
            summary: {
                totalMovements: movements,
                fulfillmentRate: Math.round(fulfillmentRate * 10) / 10,
                activeAlerts: lowStockCount
            }
        };
    }
}
