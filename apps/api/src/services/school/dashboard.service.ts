import { prisma } from '../../utils/prisma.utils';

export const getDashboardStats = async (schoolId: string) => {
	const [
		totalStock,
		pendingRequests,
		inTransit,
		lotsToConfirm
	] = await Promise.all([
		// Total de itens no stock
		prisma.stock.aggregate({
			where: { institutionId: schoolId },
			_sum: { quantity: true }
		}),
		// Pedidos pendentes criados pela escola
		prisma.request.count({
			where: {
				requesterId: schoolId,
				status: 'PENDING'
			}
		}),
		// Movimentações em trânsito para a escola
		prisma.movement.count({
			where: {
				destinationId: schoolId,
				status: 'IN_TRANSIT'
			}
		}),
		// Lotes entregues mas não confirmados
		prisma.movement.count({
			where: {
				destinationId: schoolId,
				status: 'DELIVERED',
				confirmed: false
			}
		})
	]);

	return {
		totalStock: totalStock._sum.quantity || 0,
		pendingRequests,
		inTransit,
		lotsToConfirm
	};
};

export const getMonthlyChartData = async (schoolId: string) => {
	// Pega os últimos 6 meses
	const months = [];
	for (let i = 5; i >= 0; i--) {
		const date = new Date();
		date.setMonth(date.getMonth() - i);
		months.push({
			month: date.toLocaleString('default', { month: 'short' }), // Jan, Fev, etc.
			date: date
		});
	}

	// Busca dados para cada mês
	// Nota: Isso não é super otimizado mas funciona bem para o volume de dados esperado
	const data = await Promise.all(months.map(async ({ month, date }) => {
		const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
		const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

		// Recebidos: Movimentações confirmadas que chegaram neste mês
		// Somamos a quantidade do Lote associado
		const received = await prisma.movement.findMany({
			where: {
				destinationId: schoolId,
				confirmed: true,
				arrivalDate: {
					gte: startOfMonth,
					lte: endOfMonth
				}
			},
			include: {
				lot: {
					select: { quantity: true }
				}
			}
		});

		const booksReceived = received.reduce((acc, mov) => acc + mov.lot.quantity, 0);

		// Distribuídos: Saídas do stock (historical action EXIT)
		const distributed = await prisma.stockHistory.aggregate({
			where: {
				stock: { institutionId: schoolId },
				action: 'EXIT',
				createdAt: {
					gte: startOfMonth,
					lte: endOfMonth
				}
			},
			_sum: { quantity: true }
		});

		return {
			month,
			recebidos: booksReceived,
			distribuidos: distributed._sum.quantity || 0
		};
	}));

	return data;
};

export const getRecentActivity = async (schoolId: string) => {
	// Buscar últimas movimentações (chegando)
	const movements = await prisma.movement.findMany({
		where: {
			destinationId: schoolId
		},
		orderBy: { createdAt: 'desc' },
		take: 5,
		include: {
			lot: true
		}
	});

	// Buscar últimos pedidos (feitos pela escola)
	const requests = await prisma.request.findMany({
		where: {
			requesterId: schoolId
		},
		orderBy: { createdAt: 'desc' },
		take: 5
	});

	// Combinar e normalizar
	const activities = [
		...movements.map(m => ({
			id: `mov-${m.id}`,
			type: m.status === 'DELIVERED' && !m.confirmed ? 'warning' :
				m.confirmed ? 'success' : 'info',
			title: m.confirmed ? 'Recebimento Confirmado' :
				m.status === 'DELIVERED' ? 'Lote Aguardando Confirmação' :
					'Lote em Trânsito',
			description: `Lote #${m.lot.code}`,
			date: m.confirmed ? m.arrivalDate || m.createdAt : m.createdAt
		})),
		...requests.map(r => ({
			id: `req-${r.id}`,
			type: r.status === 'ACCEPTED' ? 'success' :
				r.status === 'DENIED' ? 'error' :
					r.status === 'PENDING' ? 'warning' : 'info',
			title: r.status === 'PENDING' ? 'Pedido Pendente' :
				r.status === 'ACCEPTED' ? 'Pedido Aprovado' :
					r.status === 'DENIED' ? 'Pedido Recusado' : 'Atualização de Pedido',
			description: `Solicitação de material (${r.quantity} itens)`,
			date: r.createdAt
		}))
	];

	// Ordenar por data (mais recente primeiro) e pegar os top 5
	return activities
		.sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
		.slice(0, 5);
};
