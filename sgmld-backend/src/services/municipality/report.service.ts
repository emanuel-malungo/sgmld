import { prisma } from '../../utils/prisma.utils';

export class MunicipalityReportService {
	async getReportStats(municipalityId: string) {
		// 1. Distribution by School (Top 5 based on stock count)
		// Schools are children of the Municipality (municipalityId)
		const schools = await prisma.institution.findMany({
			where: {
				parentId: municipalityId,
				type: 'SCHOOL',
			},
			include: {
				stocks: true
			}
		});

		const schoolDistribution = schools.map(s => ({
			name: s.name,
			value: s.stocks.reduce((acc, stock) => acc + stock.quantity, 0)
		})).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

		const totalStock = schoolDistribution.reduce((acc, curr) => acc + curr.value, 0);
		const schoolDistributionWithPercentage = schoolDistribution.map(s => ({
			...s,
			percentage: totalStock > 0 ? Math.round((s.value / totalStock) * 100) : 0
		}));


		// 2. Request Stats
		// Requests come from Schools (requester.parentId = municipalityId)
		// OR requests made BY the municipality itself (requesterId = municipalityId)
		const requests = await prisma.request.groupBy({
			by: ['status'],
			where: {
				OR: [
					{ requesterId: municipalityId }, // Requests made by municipality
					{
						requester: {
							parentId: municipalityId // Requests made by schools under this municipality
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

		// Group by new status names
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
		const startOfMonth = new Date();
		startOfMonth.setDate(1);
		startOfMonth.setHours(0, 0, 0, 0);

		// Count movements involving this municipality or its schools
		const movements = await prisma.movement.count({
			where: {
				OR: [
					{ originId: municipalityId },
					{ destinationId: municipalityId },
					{ origin: { parentId: municipalityId } }, // From School
					{ destination: { parentId: municipalityId } } // To School
				],
				createdAt: {
					gte: startOfMonth
				}
			}
		});

		// Alerts (Low stock in municipality warehouse)
		const lowStockCount = await prisma.stock.count({
			where: {
				institutionId: municipalityId,
				quantity: {
					lte: 10 // Threshold
				}
			}
		});

		return {
			schoolDistribution: schoolDistributionWithPercentage,
			requestStats: requestStats,
			summary: {
				totalMovements: movements,
				fulfillmentRate: Math.round(fulfillmentRate * 10) / 10,
				activeAlerts: lowStockCount
			}
		};
	}
}
