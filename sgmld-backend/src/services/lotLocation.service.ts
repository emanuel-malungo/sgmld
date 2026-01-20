import { prisma } from '../utils/prisma.utils';

/**
 * Serviço para gerenciar a localização das quantidades de lotes
 * REGRA CRÍTICA: Um lote pode estar distribuído em várias instituições
 * Esta tabela rastreia quanto de cada lote está em cada local
 */
export class LotLocationService {
	/**
	 * Obter ou criar registro de localização do lote
	 */
	async getOrCreate(lotId: string, institutionId: string) {
		const existing = await prisma.lotLocation.findUnique({
			where: {
				lotId_institutionId: {
					lotId,
					institutionId
				}
			}
		});

		if (existing) {
			return existing;
		}

		return prisma.lotLocation.create({
			data: {
				lotId,
				institutionId,
				quantity: 0
			}
		});
	}

	/**
	 * Adicionar quantidade ao lote em uma localização
	 */
	async addQuantity(lotId: string, institutionId: string, quantity: number) {
		const location = await this.getOrCreate(lotId, institutionId);

		return prisma.lotLocation.update({
			where: { id: location.id },
			data: {
				quantity: {
					increment: quantity
				}
			}
		});
	}

	/**
	 * Remover quantidade do lote em uma localização
	 * Retorna erro se não houver quantidade suficiente
	 */
	async removeQuantity(lotId: string, institutionId: string, quantity: number) {
		const location = await prisma.lotLocation.findUnique({
			where: {
				lotId_institutionId: {
					lotId,
					institutionId
				}
			}
		});

		if (!location) {
			throw new Error(`Lote ${lotId} não encontrado na instituição ${institutionId}`);
		}

		if (location.quantity < quantity) {
			throw new Error(`Quantidade insuficiente no lote. Disponível: ${location.quantity}, Solicitado: ${quantity}`);
		}

		return prisma.lotLocation.update({
			where: { id: location.id },
			data: {
				quantity: {
					decrement: quantity
				}
			}
		});
	}

	/**
	 * Obter quantidade disponível de um lote em uma instituição
	 */
	async getQuantityAt(lotId: string, institutionId: string): Promise<number> {
		const location = await prisma.lotLocation.findUnique({
			where: {
				lotId_institutionId: {
					lotId,
					institutionId
				}
			}
		});

		return location?.quantity ?? 0;
	}

	/**
	 * Transferir quantidade entre instituições (usado na confirmação de recebimento)
	 */
	async transfer(lotId: string, fromInstitutionId: string, toInstitutionId: string, quantity: number) {
		// Usar transação para garantir atomicidade
		return prisma.$transaction(async (tx) => {
			// Verificar quantidade na origem
			const fromLocation = await tx.lotLocation.findUnique({
				where: {
					lotId_institutionId: {
						lotId,
						institutionId: fromInstitutionId
					}
				}
			});

			if (!fromLocation || fromLocation.quantity < quantity) {
				throw new Error(`Quantidade insuficiente no lote para transferência. Disponível: ${fromLocation?.quantity ?? 0}, Solicitado: ${quantity}`);
			}

			// Decrementar na origem
			await tx.lotLocation.update({
				where: { id: fromLocation.id },
				data: {
					quantity: { decrement: quantity }
				}
			});

			// Incrementar no destino (criar se não existir)
			const toLocation = await tx.lotLocation.findUnique({
				where: {
					lotId_institutionId: {
						lotId,
						institutionId: toInstitutionId
					}
				}
			});

			if (toLocation) {
				await tx.lotLocation.update({
					where: { id: toLocation.id },
					data: {
						quantity: { increment: quantity }
					}
				});
			} else {
				await tx.lotLocation.create({
					data: {
						lotId,
						institutionId: toInstitutionId,
						quantity
					}
				});
			}

			return { success: true, transferredQuantity: quantity };
		});
	}

	/**
	 * Obter distribuição completa de um lote (onde está cada parte)
	 */
	async getLotDistribution(lotId: string) {
		const locations = await prisma.lotLocation.findMany({
			where: { lotId },
			include: {
				institution: {
					select: {
						id: true,
						name: true,
						type: true
					}
				}
			}
		});

		const lot = await prisma.lot.findUnique({
			where: { id: lotId },
			select: { quantity: true }
		});

		const totalDistributed = locations.reduce((sum, loc) => sum + loc.quantity, 0);
		const inTransit = await this.getInTransitQuantity(lotId);

		return {
			totalQuantity: lot?.quantity ?? 0,
			distributed: totalDistributed,
			inTransit,
			locations: locations.map(loc => ({
				institutionId: loc.institution.id,
				institutionName: loc.institution.name,
				institutionType: loc.institution.type,
				quantity: loc.quantity
			}))
		};
	}

	/**
	 * Obter quantidade em trânsito de um lote
	 */
	private async getInTransitQuantity(lotId: string): Promise<number> {
		const movements = await prisma.movement.findMany({
			where: {
				lotId,
				status: 'IN_TRANSIT',
				confirmed: false
			},
			select: { quantity: true }
		});

		return movements.reduce((sum, mov) => sum + mov.quantity, 0);
	}

	/**
	 * Verificar se uma instituição tem quantidade disponível de um lote para redistribuir
	 */
	async hasAvailableQuantity(lotId: string, institutionId: string, requiredQuantity: number): Promise<boolean> {
		const available = await this.getQuantityAt(lotId, institutionId);
		return available >= requiredQuantity;
	}

	/**
	 * Encontrar lotes com quantidade disponível em uma instituição para determinada disciplina/classe
	 * Retorna LotLocation com lot incluído para facilitar uso nos request services
	 */
	async findAvailableLots(institutionId: string, disciplineId: string, classId: string, minQuantity: number = 1) {
		const lotLocations = await prisma.lotLocation.findMany({
			where: {
				institutionId,
				quantity: { gte: minQuantity },
				lot: {
					disciplineId,
					classId,
					status: { in: ['AVAILABLE', 'DISTRIBUTED', 'PENDING'] }
				}
			},
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				}
			},
			orderBy: {
				quantity: 'desc' // Priorizar lotes com mais quantidade
			}
		});

		return lotLocations;
	}
}

export const lotLocationService = new LotLocationService();
