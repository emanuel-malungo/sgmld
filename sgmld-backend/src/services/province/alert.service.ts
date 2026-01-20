import { prisma } from '../../utils/prisma.utils';

export const listAlerts = async (provinceId: string) => {
    const alerts: any[] = [];
    const now = new Date();

    // 1. Fetch Database Alerts (New Shipment Notifications, etc.)
    const dbAlerts = await prisma.alert.findMany({
        where: {
            resolved: false,
            OR: [
                { movement: { destinationId: provinceId } },
                { movement: { originId: provinceId } },
                { request: { requester: { parentId: provinceId } } }
            ]
        },
        include: {
            movement: {
                include: {
                    lot: {
                        include: {
                            discipline: true,
                            schoolClass: true
                        }
                    },
                    origin: true
                }
            },
            request: {
                include: {
                    requester: true,
                    discipline: true,
                    schoolClass: true
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    dbAlerts.forEach(alert => {
        let link = '/province/tracking';
        let action = 'Ver Detalhes';

        if (alert.movementId) {
            link = `/province/tracking`;
            action = 'Rastrear';
        } else if (alert.requestId) {
            link = `/province/requests`;
            action = 'Ver Pedido';
        }

        alerts.push({
            id: alert.id,
            type: alert.severity === 'HIGH' ? 'critical' : 'warning',
            category: alert.requestId ? 'Pedido' : 'Notificação',
            title: alert.requestId ? 'Novo Pedido Recebido' : 'Notificação de Sistema',
            description: alert.message,
            date: alert.createdAt.toISOString(),
            action,
            link
        });
    });

    // 2. Critical Stock (Business Logic: Stock < 500 is critical for Province)
    // Rule: "Stock < Threshold"
    const lowStocks = await prisma.stock.findMany({
        where: {
            institutionId: provinceId,
            quantity: { lt: 500 }
        },
        include: {
            discipline: true,
            schoolClass: true
        }
    });

    lowStocks.forEach(stock => {
        alerts.push({
            id: `stk-${stock.id}`,
            type: 'critical',
            category: 'Stock',
            title: 'Rutura de Stock Iminente',
            description: `O stock de ${stock.discipline.name} ${stock.schoolClass.name} atingiu o nível crítico (${stock.quantity} unidades).`,
            date: now.toISOString(),
            action: 'Ver Stock',
            link: '/province/stock'
        });
    });

    // 3. Delayed Movements (both inbound and outbound)
    // Rule: "Data prevista ultrapassada" or "Estado muda para DELAYED"

    // 3a. Movimentos atrasados recebidos pela província
    const delayedInboundMovements = await prisma.movement.findMany({
        where: {
            destinationId: provinceId,
            OR: [
                { status: 'DELAYED' },
                {
                    status: 'IN_TRANSIT',
                    expectedArrival: { lt: now }
                }
            ]
        },
        include: {
            lot: {
                include: {
                    discipline: true,
                    schoolClass: true
                }
            },
            origin: true
        }
    });

    delayedInboundMovements.forEach(move => {
        const daysLate = Math.floor((now.getTime() - move.expectedArrival.getTime()) / (1000 * 60 * 60 * 24));
        alerts.push({
            id: `mov-in-${move.id}`,
            type: daysLate > 3 ? 'critical' : 'warning',
            category: 'Atraso',
            title: `Entrega Atrasada - ${move.code}`,
            description: `Lote ${move.lot.code} (${move.lot.discipline?.name || ''} ${move.lot.schoolClass?.name || ''}) vindo de ${move.origin.name} está atrasado há ${daysLate} dia(s).`,
            date: move.expectedArrival.toISOString(),
            action: 'Rastrear',
            link: '/province/tracking'
        });
    });

    // 3b. Movimentos atrasados enviados pela província (para municípios)
    const delayedOutboundMovements = await prisma.movement.findMany({
        where: {
            originId: provinceId,
            OR: [
                { status: 'DELAYED' },
                {
                    status: 'IN_TRANSIT',
                    expectedArrival: { lt: now }
                }
            ]
        },
        include: {
            lot: {
                include: {
                    discipline: true,
                    schoolClass: true
                }
            },
            destination: true
        }
    });

    delayedOutboundMovements.forEach(move => {
        const daysLate = Math.floor((now.getTime() - move.expectedArrival.getTime()) / (1000 * 60 * 60 * 24));
        alerts.push({
            id: `mov-out-${move.id}`,
            type: daysLate > 3 ? 'critical' : 'warning',
            category: 'Atraso',
            title: `Envio Atrasado - ${move.code}`,
            description: `Lote ${move.lot.code} (${move.lot.discipline?.name || ''} ${move.lot.schoolClass?.name || ''}) enviado para ${move.destination.name} está atrasado há ${daysLate} dia(s).`,
            date: move.expectedArrival.toISOString(),
            action: 'Rastrear',
            link: '/province/tracking'
        });
    });

    // 4. Pending Requests from Municipalities (Overdue)
    // Rule: "Existe 15 pedidos pendentes aguardando aprovação há mais de 48 horas"
    const fortyEightHoursAgo = new Date(now.getTime() - (48 * 60 * 60 * 1000));

    const overdueRequestsCount = await prisma.request.count({
        where: {
            requester: {
                parentId: provinceId
            },
            status: 'PENDING',
            createdAt: { lt: fortyEightHoursAgo }
        }
    });

    if (overdueRequestsCount > 0) {
        alerts.push({
            id: 'req-aggregate',
            type: 'warning',
            category: 'Pedidos',
            title: 'Acúmulo de Pedidos Pendentes',
            description: `Existem ${overdueRequestsCount} pedidos pendentes aguardando aprovação há mais de 48 horas.`,
            date: now.toISOString(),
            action: 'Gerir Pedidos',
            link: '/province/requests'
        });
    }

    return alerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
