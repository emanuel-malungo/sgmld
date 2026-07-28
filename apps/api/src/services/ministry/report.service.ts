import { prisma } from '../../utils/prisma.utils';

export class MinistryReportService {
	// Operational Metrics
	async getOperationalMetrics() {
		const today = new Date();
		today.setHours(0, 0, 0, 0);

		const tomorrow = new Date(today);
		tomorrow.setDate(tomorrow.getDate() + 1);

		// Today's entries (received movements)
		const todayEntries = await prisma.movement.count({
			where: {
				arrivalDate: {
					gte: today,
					lt: tomorrow
				},
				status: 'DELIVERED'
			}
		});

		// Today's exits (sent movements)
		const todayExits = await prisma.movement.count({
			where: {
				departureDate: {
					gte: today,
					lt: tomorrow
				}
			}
		});

		// Fulfilled requests (last 30 days)
		const thirtyDaysAgo = new Date();
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

		const fulfilledRequests = await prisma.request.count({
			where: {
				status: 'COMPLETED',
				createdAt: {
					gte: thirtyDaysAgo
				}
			}
		});

		// Total requests in last 30 days
		const totalRequests = await prisma.request.count({
			where: {
				createdAt: {
					gte: thirtyDaysAgo
				}
			}
		});

		const fulfillmentRate = totalRequests > 0 ? Math.round((fulfilledRequests / totalRequests) * 100) : 0;

		// Active alerts
		const activeAlerts = await prisma.alert.count({
			where: {
				resolved: false
			}
		});

		// Previous day alerts for comparison
		const yesterday = new Date(today);
		yesterday.setDate(yesterday.getDate() - 1);

		const yesterdayAlerts = await prisma.alert.count({
			where: {
				resolved: false,
				createdAt: {
					lt: today
				}
			}
		});

		const alertsDiff = activeAlerts - yesterdayAlerts;

		// Get total quantities for entries/exits
		const entriesSum = await prisma.stockHistory.aggregate({
			where: {
				action: 'ENTRY',
				createdAt: {
					gte: today,
					lt: tomorrow
				}
			},
			_sum: {
				quantity: true
			}
		});

		const exitsSum = await prisma.stockHistory.aggregate({
			where: {
				action: 'EXIT',
				createdAt: {
					gte: today,
					lt: tomorrow
				}
			},
			_sum: {
				quantity: true
			}
		});

		return {
			todayEntries: entriesSum._sum.quantity || 0,
			todayExits: exitsSum._sum.quantity || 0,
			fulfilledRequests,
			fulfillmentRate,
			activeAlerts,
			alertsTrend: alertsDiff
		};
	}

	// Recent stock movements
	async getRecentMovements(limit: number = 10) {
		const movements = await prisma.stockHistory.findMany({
			take: limit,
			orderBy: {
				createdAt: 'desc'
			},
			include: {
				stock: {
					include: {
						discipline: true,
						schoolClass: true
					}
				}
			}
		});

		return movements.map(m => ({
			item: `${m.stock.discipline.name} - ${m.stock.schoolClass.name}`,
			type: m.action === 'ENTRY' ? 'Entrada' : 'Saída',
			quantity: m.quantity,
			status: 'CONFIRMED',
			createdAt: m.createdAt,
			description: m.description || ''
		}));
	}

	// Regional distribution (by type)
	async getRegionalDistribution() {
		// Get all institutions grouped by type
		const institutions = await prisma.institution.groupBy({
			by: ['type'],
			_count: {
				id: true
			},
			where: {
				type: {
					in: ['PROVINCIAL', 'MUNICIPAL', 'SCHOOL']
				}
			}
		});

		const total = institutions.reduce((sum, inst) => sum + inst._count.id, 0);

		// Map type names to Portuguese
		const typeNames: Record<string, string> = {
			'PROVINCIAL': 'Provincial',
			'MUNICIPAL': 'Municipal',
			'SCHOOL': 'Escolas'
		};

		const distribution = institutions.map(inst => ({
			region: typeNames[inst.type] || inst.type,
			value: Math.round((inst._count.id / total) * 100),
			count: inst._count.id
		}));

		return distribution;
	}

	// Deficit by region (based on pending requests)
	async getDeficitByRegion() {
		const pendingRequests = await prisma.request.findMany({
			where: {
				status: {
					in: ['PENDING', 'DENIED']
				}
			},
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});

		const deficitByInstitution = pendingRequests.reduce((acc: Record<string, { count: number, quantity: number }>, req) => {
			const institutionName = req.requester.name || 'Outros';
			if (!acc[institutionName]) {
				acc[institutionName] = { count: 0, quantity: 0 };
			}
			acc[institutionName].count += 1;
			acc[institutionName].quantity += req.quantity;
			return acc;
		}, {});

		return Object.entries(deficitByInstitution).map(([institution, data]) => ({
			region: institution,
			deficitCount: data.count,
			deficitQuantity: data.quantity
		}));
	}

	// Logistic efficiency metrics
	async getLogisticsMetrics() {
		// Average delivery time (delivered movements)
		const deliveredMovements = await prisma.movement.findMany({
			where: {
				status: 'DELIVERED',
				arrivalDate: {
					not: null
				}
			},
			select: {
				departureDate: true,
				arrivalDate: true
			}
		});

		let totalDays = 0;
		deliveredMovements.forEach(m => {
			if (m.arrivalDate && m.departureDate) {
				const diff = m.arrivalDate.getTime() - m.departureDate.getTime();
				totalDays += diff / (1000 * 60 * 60 * 24);
			}
		});

		const avgDeliveryTime = deliveredMovements.length > 0 
			? (totalDays / deliveredMovements.length).toFixed(1) 
			: '0';

		// Success rate (delivered vs total)
		const totalMovements = await prisma.movement.count();
		const successfulDeliveries = await prisma.movement.count({
			where: {
				status: 'DELIVERED'
			}
		});

		const successRate = totalMovements > 0 
			? ((successfulDeliveries / totalMovements) * 100).toFixed(1) 
			: '0';

		// Total books distributed this year
		const yearStart = new Date(new Date().getFullYear(), 0, 1);
		const booksDistributed = await prisma.stockHistory.aggregate({
			where: {
				action: 'EXIT',
				createdAt: {
					gte: yearStart
				}
			},
			_sum: {
				quantity: true
			}
		});

		return {
			avgDeliveryTime,
			successRate,
			booksDistributed: booksDistributed._sum.quantity || 0
		};
	}
}

export const ministryReportService = new MinistryReportService();
