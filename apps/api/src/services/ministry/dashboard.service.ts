import { prisma } from '../../utils/prisma.utils';

export class MinistryDashboardService {
    async getDashboardStats() {
        // 1. Core Metrics
        const totalStock = await prisma.stock.aggregate({
            _sum: {
                quantity: true
            }
        });

        const totalSchools = await prisma.institution.count({
            where: {
                type: 'SCHOOL'
            }
        });

        const activeRequests = await prisma.request.count({
            where: {
                status: {
                    in: ['PENDING', 'ACCEPTED']
                }
            }
        });

        const activeMovements = await prisma.movement.count({
            where: {
                status: 'IN_TRANSIT'
            }
        });

        // 2. Delivery Status Distribution (for Pie Chart)
        const deliveryGroups = await prisma.movement.groupBy({
            by: ['status'],
            _count: {
                id: true
            }
        });

        // Map Prisma MovementStatus to Frontend expected keys if needed, or pass as is
        // Frontend expects: Entregues, Em Trânsito, Pendentes, Atrasados
        // Prisma: IN_TRANSIT, DELIVERED, DELAYED, CANCELLED
        // Note: "Pendentes" might refer to Requests pending shipment, or Movements not yet started?
        // Movement has no "PENDING" status in schema derived earlier?
        // Let's assume Pending Movements are movements that are created but effectively "IN_TRANSIT" or just map available statuses.
        // Actually, let's just return the raw counts and let frontend map.

        // 3. Delivery Trend (Last 6 Months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1); // Start of that month

        // Aggregate Requests by Month
        // Prisma doesn't support sophisticated date grouping easily without raw query, 
        // but we can fetch all requests/movements in range and group in JS which is fine for dashboard scale.
        const recentRequests = await prisma.request.findMany({
            where: {
                createdAt: {
                    gte: sixMonthsAgo
                }
            },
            select: {
                createdAt: true
            }
        });

        const recentDeliveries = await prisma.movement.findMany({
            where: {
                status: 'DELIVERED',
                arrivalDate: {
                    gte: sixMonthsAgo
                }
            },
            select: {
                arrivalDate: true
            }
        });

        // Group by Month (Format: "Jan", "Feb", etc)
        const trendData = this.groupDataByMonth(recentRequests, recentDeliveries, sixMonthsAgo);

        // 4. Alerts
        const alerts = await prisma.alert.findMany({
            where: {
                resolved: false
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 5,
            include: {
                // Try to get location context if possible
                movement: { include: { destination: true } },
                request: { include: { requester: true } },
                stock: { include: { institution: true } }
            }
        });

        // Transform Alerts to simplified format
        const formattedAlerts = alerts.map(alert => {
            let location = 'Desconhecido';
            if (alert.stock?.institution) location = alert.stock.institution.name;
            else if (alert.request?.requester) location = alert.request.requester.name;
            else if (alert.movement?.destination) location = `Rota para ${alert.movement.destination.name}`;
            else if (alert.location) location = alert.location;

            return {
                id: alert.id,
                type: alert.type.toLowerCase(),
                title: this.getAlertTitle(alert),
                location: location,
                description: alert.message,
                severity: alert.severity.toLowerCase(),
                time: alert.createdAt // Frontend can format "time ago"
            };
        });

        return {
            stats: {
                totalStock: totalStock._sum.quantity || 0,
                totalSchools,
                activeRequests,
                activeMovements
            },
            charts: {
                deliveryStatus: deliveryGroups.map(g => ({ status: g.status, count: g._count.id })),
                deliveryTrend: trendData
            },
            alerts: formattedAlerts
        };
    }

    private groupDataByMonth(requests: { createdAt: Date }[], deliveries: { arrivalDate: Date | null }[], startDate: Date) {
        const months = [];
        const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

        let current = new Date(startDate);
        const now = new Date();

        while (current <= now) {
            const monthIdx = current.getMonth();
            const year = current.getFullYear();
            const label = monthNames[monthIdx];

            const reqCount = requests.filter(r => r.createdAt.getMonth() === monthIdx && r.createdAt.getFullYear() === year).length;
            const delCount = deliveries.filter(d => d.arrivalDate && d.arrivalDate.getMonth() === monthIdx && d.arrivalDate.getFullYear() === year).length;

            months.push({
                month: label,
                pedidos: reqCount,
                entregas: delCount
            });

            current.setMonth(current.getMonth() + 1);
        }
        return months;
    }

    private getAlertTitle(alert: any) {
        // Map types to meaningful titles if message isn't sufficient
        switch (alert.type) {
            case 'DELAY': return 'Atraso na Entrega';
            case 'NO_STOCK': return 'Rotura de Stock';
            case 'INCIDENT': return 'Incidente Logístico';
            default: return 'Alerta do Sistema';
        }
    }
}
