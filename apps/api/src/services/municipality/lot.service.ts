import { prisma } from '../../utils/prisma.utils';

export class MunicipalityLotService {
	/**
	 * Listar lotes disponíveis no município
	 * NOVA LÓGICA: Usa LotLocation para ver quantidade de cada lote no município
	 */
	async listLots(institutionId: string, type: 'received' | 'sent') {
		if (type === 'received') {
			// Lotes que o município possui (via LotLocation)
			const lotLocations = await prisma.lotLocation.findMany({
				where: { 
					institutionId,
					quantity: { gt: 0 }
				},
				include: {
					lot: {
						include: {
							origin: { select: { name: true } },
							discipline: { select: { name: true } },
							schoolClass: { select: { name: true } }
						}
					}
				},
				orderBy: { lot: { createdAt: 'desc' } }
			});

			return lotLocations.map(loc => ({
				id: loc.lot.id,
				code: loc.lot.code,
				origin: loc.lot.origin.name,
				destination: '-', // Não há mais destino fixo, o município é o local atual
				date: loc.lot.createdAt.toLocaleDateString('pt-BR'),
				quantity: loc.quantity, // Quantidade disponível neste município
				totalQuantity: loc.lot.quantity, // Quantidade total do lote
				items: `${loc.lot.discipline.name} ${loc.lot.schoolClass.name}`,
				status: loc.quantity > 0 ? 'available' : 'exhausted'
			}));
		} else {
			// Lotes que o município enviou (movimentações de saída)
			const movements = await prisma.movement.findMany({
				where: { originId: institutionId },
				include: {
					lot: {
						include: {
							discipline: { select: { name: true } },
							schoolClass: { select: { name: true } }
						}
					},
					destination: { select: { name: true } }
				},
				orderBy: { createdAt: 'desc' }
			});

			return movements.map(mov => ({
				id: mov.id,
				code: mov.code,
				origin: '-',
				destination: mov.destination.name,
				date: mov.departureDate.toLocaleDateString('pt-BR'),
				quantity: mov.quantity, // Quantidade enviada neste movimento
				items: `${mov.lot.discipline.name} ${mov.lot.schoolClass.name}`,
				status: this.mapMovementStatus(mov.status)
			}));
		}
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

	/**
	 * Enviar lote para escola
	 */
	async sendToSchool(data: {
		lotId: string;
		municipalityId: string;
		schoolId: string;
		quantity: number;
		departureDate: Date;
		expectedArrival: Date;
		driverName?: string;
		vehicleModel?: string;
		vehiclePlate?: string;
	}) {
		// 1. Validar escola
		const school = await prisma.institution.findUnique({
			where: { id: data.schoolId }
		});

		if (!school || school.type !== 'SCHOOL') {
			throw new Error('Escola inválida');
		}

		// 2. Verificar se escola pertence ao município
		if (school.parentId !== data.municipalityId) {
			throw new Error('Escola não pertence a este município');
		}

		// 3. Validar lote e quantidade disponível no município
		const lotLocation = await prisma.lotLocation.findUnique({
			where: {
				lotId_institutionId: {
					lotId: data.lotId,
					institutionId: data.municipalityId
				}
			},
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				}
			}
		});

		if (!lotLocation) {
			throw new Error('Lote não encontrado no município');
		}

		if (lotLocation.quantity < data.quantity) {
			throw new Error(`Quantidade insuficiente. Disponível: ${lotLocation.quantity}`);
		}

		// 4. Gerar código único do movimento
		const movementCount = await prisma.movement.count();
		const movementCode = `MOV-${String(movementCount + 1).padStart(6, '0')}`;

		// 5. Criar movimento
		const movement = await prisma.movement.create({
			data: {
				code: movementCode,
				lotId: data.lotId,
				originId: data.municipalityId,
				destinationId: data.schoolId,
				quantity: data.quantity,
				departureDate: data.departureDate,
				expectedArrival: data.expectedArrival,
				status: 'IN_TRANSIT',
				driverName: data.driverName,
				vehicleModel: data.vehicleModel,
				vehiclePlate: data.vehiclePlate
			}
		});

		// 6. Atualizar LotLocation: diminuir do município
		await prisma.lotLocation.update({
			where: {
				lotId_institutionId: {
					lotId: data.lotId,
					institutionId: data.municipalityId
				}
			},
			data: {
				quantity: { decrement: data.quantity }
			}
		});

		// 7. Criar ou atualizar LotLocation na escola
		await prisma.lotLocation.upsert({
			where: {
				lotId_institutionId: {
					lotId: data.lotId,
					institutionId: data.schoolId
				}
			},
			update: {
				quantity: { increment: data.quantity }
			},
			create: {
				lotId: data.lotId,
				institutionId: data.schoolId,
				quantity: data.quantity
			}
		});

		return {
			message: 'Lote enviado para escola com sucesso',
			movement
		};
	}
}
