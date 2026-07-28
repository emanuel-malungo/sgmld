import { prisma } from '../../utils/prisma.utils';

export class MunicipalityAlertService {
	async listAlerts(institutionId: string) {
		return prisma.alert.findMany({
			where: {
				resolved: false, // Default to unresolved? Or all? Frontend Alerts.tsx shows "Mark as Resolved" action on active alerts.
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
			include: {
				stock: true,
				request: true,
				movement: true,
				lot: true
			}
		});
	}

	async resolveAlert(alertId: string, resolvedBy: string) {
		return prisma.alert.update({
			where: { id: alertId },
			data: {
				resolved: true,
				resolvedAt: new Date(),
				resolvedBy
			}
		});
	}

	/**
	 * Gerar alertas automáticos de atraso para movimentos do município
	 */
	async generateDelayAlerts(institutionId: string) {
		const now = new Date();
		const alerts = [];

		// Movimentos atrasados recebendo (município é destino)
		const delayedInboundMovements = await prisma.movement.findMany({
			where: {
				destinationId: institutionId,
				status: 'IN_TRANSIT',
				expectedArrival: { lt: now }
			},
			include: {
				lot: true,
				origin: true,
				destination: true
			}
		});

		for (const movement of delayedInboundMovements) {
			// Atualizar status para DELAYED
			await prisma.movement.update({
				where: { id: movement.id },
				data: { status: 'DELAYED' }
			});

			// Verificar se já existe alerta para este movimento
			const existingAlert = await prisma.alert.findFirst({
				where: {
					movementId: movement.id,
					type: 'DELAY',
					resolved: false
				}
			});

			if (!existingAlert) {
				const daysLate = Math.floor((now.getTime() - movement.expectedArrival.getTime()) / (1000 * 60 * 60 * 24));

				const alert = await prisma.alert.create({
					data: {
						type: 'DELAY',
						severity: daysLate > 7 ? 'HIGH' : daysLate > 3 ? 'MEDIUM' : 'LOW',
						source: 'SYSTEM',
						message: `Movimento ${movement.code} atrasado há ${daysLate} dia(s). Origem: ${movement.origin.name}`,
						location: movement.destination.name,
						movementId: movement.id,
						lotId: movement.lotId
					}
				});

				alerts.push(alert);
			}
		}

		// Movimentos atrasados enviando (município é origem)
		const delayedOutboundMovements = await prisma.movement.findMany({
			where: {
				originId: institutionId,
				status: 'IN_TRANSIT',
				expectedArrival: { lt: now }
			},
			include: {
				lot: true,
				origin: true,
				destination: true
			}
		});

		for (const movement of delayedOutboundMovements) {
			// Atualizar status para DELAYED
			await prisma.movement.update({
				where: { id: movement.id },
				data: { status: 'DELAYED' }
			});

			// Verificar se já existe alerta
			const existingAlert = await prisma.alert.findFirst({
				where: {
					movementId: movement.id,
					type: 'DELAY',
					resolved: false
				}
			});

			if (!existingAlert) {
				const daysLate = Math.floor((now.getTime() - movement.expectedArrival.getTime()) / (1000 * 60 * 60 * 24));

				const alert = await prisma.alert.create({
					data: {
						type: 'DELAY',
						severity: daysLate > 7 ? 'HIGH' : daysLate > 3 ? 'MEDIUM' : 'LOW',
						source: 'SYSTEM',
						message: `Movimento ${movement.code} atrasado há ${daysLate} dia(s). Destino: ${movement.destination.name}`,
						location: movement.origin.name,
						movementId: movement.id,
						lotId: movement.lotId
					}
				});

				alerts.push(alert);
			}
		}

		return {
			message: `${alerts.length} alertas de atraso gerados`,
			alerts
		};
	}

	/**
	 * Gerar alertas de stock baixo para o município
	 */
	async generateLowStockAlerts(institutionId: string) {
		const THRESHOLD = 100; // Limite para município
		const lowStocks = await prisma.stock.findMany({
			where: {
				institutionId,
				quantity: { lt: THRESHOLD }
			},
			include: {
				discipline: true,
				schoolClass: true
			}
		});

		const alerts = [];
		for (const stock of lowStocks) {
			const existingAlert = await prisma.alert.findFirst({
				where: {
					stockId: stock.id,
					type: 'NO_STOCK',
					resolved: false
				}
			});

			if (!existingAlert) {
				const alert = await prisma.alert.create({
					data: {
						type: 'NO_STOCK',
						severity: stock.quantity === 0 ? 'HIGH' : 'MEDIUM',
						source: 'SYSTEM',
						message: `Stock crítico de ${stock.discipline.name} ${stock.schoolClass.name}: apenas ${stock.quantity} unidades restantes.`,
						location: 'Depósito Municipal',
						stockId: stock.id
					}
				});
				alerts.push(alert);
			}
		}
		return alerts;
	}

	/**
	 * Gerar alertas para pedidos de escolas pendentes há mais de 48 horas
	 */
	async generatePendingRequestAlerts(institutionId: string) {
		const fortyEightHoursAgo = new Date(Date.now() - (48 * 60 * 60 * 1000));

		// Buscar escolas do município
		const schools = await prisma.institution.findMany({
			where: { parentId: institutionId }
		});
		const schoolIds = schools.map(s => s.id);

		const pendingRequests = await prisma.request.findMany({
			where: {
				requesterId: { in: schoolIds },
				status: 'PENDING',
				createdAt: { lt: fortyEightHoursAgo }
			},
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});

		const alerts = [];
		for (const request of pendingRequests) {
			const existingAlert = await prisma.alert.findFirst({
				where: {
					requestId: request.id,
					type: 'DELAY',
					resolved: false
				}
			});

			if (!existingAlert) {
				const alert = await prisma.alert.create({
					data: {
						type: 'DELAY',
						severity: 'MEDIUM',
						source: 'SYSTEM',
						message: `Pedido da escola ${request.requester.name} (${request.discipline.name}) aguarda processamento há mais de 48 horas.`,
						location: 'Gestão de Pedidos',
						requestId: request.id
					}
				});
				alerts.push(alert);
			}
		}
		return alerts;
	}
}
