import { prisma } from '../../utils/prisma.utils';

export class ProvinceLotService {
	/**
	 * Listar lotes com paginação e busca
	 */
	async list(institutionId: string, params: { page: number; limit: number; search: string }) {
		const { page, limit, search } = params;
		const skip = (page - 1) * limit;

		// Buscar todas as distribuições de lotes na província
		const whereClause: any = {
			institutionId,
			quantity: { gt: 0 }
		};

		// Adicionar busca se fornecida
		if (search) {
			whereClause.OR = [
				{ lot: { code: { contains: search, mode: 'insensitive' } } },
				{ lot: { discipline: { name: { contains: search, mode: 'insensitive' } } } },
				{ lot: { schoolClass: { name: { contains: search, mode: 'insensitive' } } } }
			];
		}

		const [lotLocations, total] = await Promise.all([
			prisma.lotLocation.findMany({
				where: whereClause,
				include: {
					lot: {
						include: {
							discipline: { select: { id: true, name: true } },
							schoolClass: { select: { id: true, name: true } }
						}
					},
					institution: { select: { id: true, name: true } }
				},
				orderBy: { lot: { createdAt: 'desc' } },
				skip,
				take: limit
			}),
			prisma.lotLocation.count({ where: whereClause })
		]);

		// Buscar distribuições de cada lote (onde ele está)
		const lotIds = lotLocations.map(ll => ll.lotId);
		const allDistributions = await prisma.lotLocation.findMany({
			where: {
				lotId: { in: lotIds },
				quantity: { gt: 0 }
			},
			include: {
				institution: { select: { id: true, name: true } }
			}
		});

		const data = lotLocations.map(loc => {
			const distributions = allDistributions
				.filter(d => d.lotId === loc.lotId)
				.map(d => ({
					institutionId: d.institutionId,
					institutionName: d.institution.name,
					quantity: d.quantity
				}));

			return {
				id: loc.lotId,
				code: loc.lot.code,
				discipline: loc.lot.discipline,
				schoolClass: loc.lot.schoolClass,
				quantity: loc.quantity,
				status: loc.quantity > 0 ? 'AVAILABLE' : 'EXHAUSTED',
				distribution: distributions
			};
		});

		return {
			data,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Enviar lote para município
	 */
	async sendToMunicipality(
		provinceId: string, 
		lotId: string, 
		municipalityId: string, 
		quantity: number,
		departureDate: Date,
		expectedArrival: Date,
		driverName?: string,
		vehicleModel?: string,
		vehiclePlate?: string
	) {
		// Verificar se a província tem o lote disponível
		const lotLocation = await prisma.lotLocation.findFirst({
			where: {
				lotId,
				institutionId: provinceId
			}
		});

		if (!lotLocation) {
			throw new Error('Lote não encontrado na província.');
		}

		if (lotLocation.quantity < quantity) {
			throw new Error('Quantidade insuficiente no estoque da província.');
		}

		// Verificar se o município existe
		const municipality = await prisma.institution.findUnique({
			where: { id: municipalityId }
		});

		if (!municipality || municipality.type !== 'MUNICIPAL') {
			throw new Error('Município não encontrado.');
		}

		// Gerar código único para o movimento
		const movementCount = await prisma.movement.count();
		const code = `MOV-${String(movementCount + 1).padStart(6, '0')}`;

		// Criar movimento
		await prisma.movement.create({
			data: {
				code,
				lotId,
				originId: provinceId,
				destinationId: municipalityId,
				quantity,
				departureDate,
				expectedArrival,
				driverName: driverName || null,
				vehicleModel: vehicleModel || null,
				vehiclePlate: vehiclePlate || null,
				status: 'IN_TRANSIT'
			}
		});

		// Atualizar quantidade na província
		await prisma.lotLocation.update({
			where: { id: lotLocation.id },
			data: { quantity: lotLocation.quantity - quantity }
		});

		// Criar ou atualizar lotLocation no município
		const municipalityLotLocation = await prisma.lotLocation.findFirst({
			where: {
				lotId,
				institutionId: municipalityId
			}
		});

		if (municipalityLotLocation) {
			await prisma.lotLocation.update({
				where: { id: municipalityLotLocation.id },
				data: { quantity: municipalityLotLocation.quantity + quantity }
			});
		} else {
			await prisma.lotLocation.create({
				data: {
					lotId,
					institutionId: municipalityId,
					quantity
				}
			});
		}
	}

	/**
	 * Listar lotes disponíveis na província
	 * NOVA LÓGICA: Usa LotLocation para ver quantidade de cada lote na província
	 */
	async listReceived(institutionId: string) {
		const lotLocations = await prisma.lotLocation.findMany({
			where: { 
				institutionId,
				quantity: { gt: 0 }
			},
			include: {
				lot: {
					include: {
						origin: { select: { id: true, name: true } },
						discipline: { select: { id: true, name: true } },
						schoolClass: { select: { id: true, name: true } }
					}
				}
			},
			orderBy: { lot: { createdAt: 'desc' } }
		});

		return lotLocations.map(loc => ({
			id: loc.lot.code,
			_id: loc.lot.id,
			origin: loc.lot.origin.name,
			date: loc.lot.createdAt.toLocaleDateString('pt-BR'),
			quantity: loc.quantity, // Quantidade disponível nesta província
			totalQuantity: loc.lot.quantity, // Quantidade total do lote
			items: `${loc.lot.discipline.name} ${loc.lot.schoolClass.name}`,
			status: loc.quantity > 0 ? 'available' : 'exhausted',
			rawDate: loc.lot.createdAt
		}));
	}

	/**
	 * Listar movimentações enviadas pela província
	 * NOVA LÓGICA: Lista movimentos de saída ao invés de lotes com destinationId
	 */
	async listSent(institutionId: string) {
		const movements = await prisma.movement.findMany({
			where: { originId: institutionId },
			include: {
				lot: {
					include: {
						discipline: { select: { id: true, name: true } },
						schoolClass: { select: { id: true, name: true } }
					}
				},
				destination: { select: { id: true, name: true } }
			},
			orderBy: { createdAt: 'desc' }
		});

		return movements.map(mov => ({
			id: mov.code,
			_id: mov.id,
			destination: mov.destination.name,
			date: mov.departureDate.toLocaleDateString('pt-BR'),
			quantity: mov.quantity,
			items: `${mov.lot.discipline.name} ${mov.lot.schoolClass.name}`,
			status: this.mapMovementStatus(mov.status),
			rawDate: mov.createdAt
		}));
	}

	private mapMovementStatus(status: string) {
		switch (status) {
			case 'IN_TRANSIT': return 'in_transit';
			case 'DELIVERED': return 'delivered';
			case 'DELAYED': return 'delayed';
			case 'CANCELLED': return 'cancelled';
			default: return status.toLowerCase();
		}
	}
}
