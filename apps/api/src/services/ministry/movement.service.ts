import { prisma } from '../../utils/prisma.utils';
import { safeGet, safeSet, safeDel, safeKeys } from '../../utils/redis';
import { MovementStatus, Prisma } from '@prisma/client';
import { MovementWithRelations } from '../../types/ministry/movement.types';
import { stockService } from './stock.service';
import { alertService } from './alert.service';
import { lotLocationService } from '../lotLocation.service';
import { sendDelayedMovementAlert, sendNewShipmentEmail } from '../../utils/email.utils';

interface CreateMovementInput {
	lotId: string;
	originId: string;
	destinationId: string;
	quantity: number; // Quantidade a ser movimentada (pode ser fração do lote)
	departureDate: Date;
	expectedArrival: Date;
	driverName?: string;
	vehicleModel?: string;
	vehiclePlate?: string;
	justification?: string;
}

interface ListMovementsOptions {
	page?: number;
	limit?: number;
	status?: MovementStatus;
	search?: string;
	originId?: string;
	destinationId?: string;
	lotId?: string;
	institutionId?: string;
}

export class MovementService {
	private cachePrefix = 'movements:';
	private cacheTTL = 3600;

	/**
	 * Gerar código único para a movimentação (TRK-YYYY-XXX)
	 */
	private async generateMovementCode(): Promise<string> {
		const year = new Date().getFullYear();
		const count = await prisma.movement.count({
			where: {
				code: {
					startsWith: `TRK-${year}-`
				}
			}
		});
		const sequence = (count + 1).toString().padStart(3, '0');
		return `TRK-${year}-${sequence}`;
	}

	/**
	 * Validar hierarquia entre origem e destino
	 * REGRA: Instituição só pode enviar para nível imediatamente abaixo
	 */
	private validateHierarchy(originType: string, destinationType: string): void {
		const validDestinations: Record<string, string[]> = {
			'MINISTRY': ['PROVINCIAL'],
			'PROVINCIAL': ['MUNICIPAL'],
			'MUNICIPAL': ['SCHOOL'],
			'SCHOOL': []
		};

		if (!validDestinations[originType]) {
			throw new Error(`Tipo de origem inválido: ${originType}`);
		}

		if (validDestinations[originType].length === 0) {
			throw new Error(`${originType} não pode enviar movimentações.`);
		}

		if (!validDestinations[originType].includes(destinationType)) {
			throw new Error(
				`Hierarquia inválida: ${originType} só pode enviar para ${validDestinations[originType].join(', ')}. ` +
				`Não pode enviar para ${destinationType}.`
			);
		}
	}

	/**
	 * Criar uma nova movimentação
	 * ⚠️ REGRA CRÍTICA: Movimentação pode ser de quantidade parcial do lote
	 */
	async createMovement(data: CreateMovementInput): Promise<MovementWithRelations> {
		// Validar lote
		const lot = await prisma.lot.findUnique({
			where: { id: data.lotId },
			include: {
				origin: true,
				discipline: true,
				schoolClass: true
			}
		});

		if (!lot) {
			throw new Error('Lote não encontrado.');
		}

		// Verificar se o lote está disponível para movimentação
		if (lot.status === 'EXHAUSTED') {
			throw new Error('Lote esgotado. Não é possível criar movimentação.');
		}

		// Validar origem e destino
		const [origin, destination] = await Promise.all([
			prisma.institution.findUnique({ where: { id: data.originId } }),
			prisma.institution.findUnique({ where: { id: data.destinationId } })
		]);

		if (!origin) {
			throw new Error('Instituição de origem não encontrada.');
		}

		if (!destination) {
			throw new Error('Instituição de destino não encontrada.');
		}

		// Validar hierarquia
		this.validateHierarchy(origin.type, destination.type);

		// ⚠️ VERIFICAR QUANTIDADE DISPONÍVEL NO LOTE NA ORIGEM
		const availableQuantity = await lotLocationService.getQuantityAt(data.lotId, data.originId);
		if (availableQuantity < data.quantity) {
			throw new Error(`Quantidade insuficiente do lote na origem. Disponível: ${availableQuantity}, Solicitado: ${data.quantity}`);
		}

		// Gerar código da movimentação
		const code = await this.generateMovementCode();

		// Usar transação para garantir atomicidade
		const movement = await prisma.$transaction(async (tx) => {
			// 1. Criar movimentação com quantidade
			const newMovement = await tx.movement.create({
				data: {
					code,
					lotId: data.lotId,
					originId: data.originId,
					destinationId: data.destinationId,
					quantity: data.quantity,
					departureDate: data.departureDate,
					expectedArrival: data.expectedArrival,
					status: 'IN_TRANSIT',
					driverName: data.driverName,
					vehicleModel: data.vehicleModel,
					vehiclePlate: data.vehiclePlate,
					justification: data.justification
				},
				include: {
					lot: {
						include: {
							discipline: true,
							schoolClass: true
						}
					},
					origin: true,
					destination: true,
					alerts: true
				}
			});

			// 2. Deduzir quantidade do LotLocation na origem
			await tx.lotLocation.update({
				where: {
					lotId_institutionId: {
						lotId: data.lotId,
						institutionId: data.originId
					}
				},
				data: {
					quantity: { decrement: data.quantity }
				}
			});

			// 3. Atualizar Stock na origem (deduzir)
			const originStock = await tx.stock.findUnique({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: data.originId,
						disciplineId: lot.disciplineId,
						classId: lot.classId
					}
				}
			});

			if (originStock) {
				await tx.stock.update({
					where: { id: originStock.id },
					data: {
						quantity: { decrement: data.quantity }
					}
				});

				// Registrar histórico do Stock (saída)
				await tx.stockHistory.create({
					data: {
						stockId: originStock.id,
						action: 'EXIT',
						quantity: data.quantity,
						origin: destination.name,
						responsible: 'Sistema',
						description: `Saída para ${destination.name} - Movimentação ${code}`,
						relatedId: newMovement.id
					}
				});
			}

			// 4. Atualizar histórico do lote
			const lotForHistory = await tx.lot.findUnique({ where: { id: data.lotId } });
			if (lotForHistory) {
				const history = (lotForHistory.history as any) || [];
				history.push({
					date: new Date().toISOString(),
					action: 'Movimentação Criada',
					description: `${data.quantity} unidades saíram de ${origin.name} com destino a ${destination.name}`,
					type: 'transport'
				});

				await tx.lot.update({
					where: { id: data.lotId },
					data: {
						status: 'PENDING',
						history: history as any
					}
				});
			}

			return newMovement;
		});

		// 5. Notificações e Alertas (Pós-transação para não bloquear)
		try {
			// Criar alerta no sistema para o destino
			await alertService.createSystemAlert({
				type: 'OTHER',
				severity: 'LOW',
				message: `Novo lote ${lot.code} em trânsito com destino a ${destination.name}.`,
				location: destination.name,
				movementId: movement.id,
				lotId: lot.id
			});

			// Enviar emails para os usuários do destino
			const destinationUsers = await prisma.user.findMany({
				where: { institutionId: data.destinationId, active: true }
			});

			for (const user of destinationUsers) {
				await sendNewShipmentEmail(
					user.email,
					user.name,
					movement.code,
					origin.name,
					destination.name,
					lot.discipline?.name || 'N/A',
					lot.schoolClass?.name || 'N/A',
					data.quantity,
					data.expectedArrival.toLocaleDateString()
				);
			}
		} catch (error) {
			console.error('[ERROR] Falha ao enviar notificações de movimentação:', error);
			// Não relançamos o erro para não quebrar a criação da movimentação
		}

		// Limpar cache
		await this.clearCache();

		return movement as MovementWithRelations;
	}

	/**
	 * Listar movimentações com filtros e paginação
	 */
	async listMovements(options: ListMovementsOptions = {}) {
		const {
			page = 1,
			limit = 10,
			status,
			search,
			originId,
			destinationId,
			lotId,
			institutionId
		} = options;

		const skip = (page - 1) * limit;
		const where: Prisma.MovementWhereInput = {};

		// Filtro por visibilidade hierárquica
		if (institutionId) {
			const institution = await prisma.institution.findUnique({
				where: { id: institutionId }
			});

			if (institution) {
				if (institution.type === 'MINISTRY') {
					// Ministério vê todas
				} else if (institution.type === 'PROVINCIAL' || institution.type === 'MUNICIPAL') {
					const descendantIds = await this.getDescendantIds(institutionId);
					where.OR = [
						{ originId: { in: descendantIds } },
						{ destinationId: { in: descendantIds } }
					];
				} else if (institution.type === 'SCHOOL') {
					where.OR = [
						{ originId: institutionId },
						{ destinationId: institutionId }
					];
				}
			}
		}

		if (status) where.status = status;
		if (originId) where.originId = originId;
		if (destinationId) where.destinationId = destinationId;
		if (lotId) where.lotId = lotId;

		if (search) {
			where.OR = [
				{ code: { contains: search } },
				{ origin: { name: { contains: search } } },
				{ destination: { name: { contains: search } } }
			];
		}

		const [movements, total] = await Promise.all([
			prisma.movement.findMany({
				where,
				skip,
				take: limit,
				include: {
					lot: {
						include: {
							discipline: true,
							schoolClass: true
						}
					},
					origin: true,
					destination: true,
					alerts: { orderBy: { createdAt: 'desc' } }
				},
				orderBy: { createdAt: 'desc' }
			}),
			prisma.movement.count({ where })
		]);

		return {
			data: movements as MovementWithRelations[],
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Obter detalhes de uma movimentação específica
	 */
	async getMovementById(id: string): Promise<MovementWithRelations> {
		const cacheKey = `${this.cachePrefix}${id}`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		const movement = await prisma.movement.findUnique({
			where: { id },
			include: {
				lot: {
					include: {
						discipline: true,
						schoolClass: true
					}
				},
				origin: true,
				destination: true,
				alerts: { orderBy: { createdAt: 'desc' } }
			}
		});

		if (!movement) {
			throw new Error('Movimentação não encontrada.');
		}

		await safeSet(cacheKey, JSON.stringify(movement), 'EX', this.cacheTTL);

		return movement as MovementWithRelations;
	}

	/**
	 * Confirmar recebimento (apenas pelo destino)
	 * ⚠️ REGRA CRÍTICA: Suporta recebimento parcial (divergência)
	 */
	async confirmReceipt(
		id: string,
		userId: string,
		arrivalDate?: Date,
		quantityReceived?: number // Se diferente, indica divergência
	): Promise<MovementWithRelations> {
		const movement = await this.getMovementById(id);

		// Verificar usuário
		const user = await prisma.user.findUnique({ where: { id: userId } });

		if (!user) {
			throw new Error('Usuário não encontrado.');
		}

		if (user.institutionId !== movement.destinationId) {
			throw new Error('Apenas o destino pode confirmar o recebimento.');
		}

		if (movement.confirmed) {
			throw new Error('Recebimento já foi confirmado.');
		}

		const actualArrivalDate = arrivalDate || new Date();
		const actualQuantityReceived = quantityReceived ?? movement.quantity;
		const hasDivergence = actualQuantityReceived !== movement.quantity;

		// Usar transação para garantir atomicidade
		const updatedMovement = await prisma.$transaction(async (tx) => {
			// 1. Atualizar movimentação
			const updated = await tx.movement.update({
				where: { id },
				data: {
					status: 'DELIVERED',
					confirmed: true,
					arrivalDate: actualArrivalDate,
					quantityReceived: actualQuantityReceived
				},
				include: {
					lot: {
						include: {
							discipline: true,
							schoolClass: true
						}
					},
					origin: true,
					destination: true,
					alerts: true
				}
			});

			// 2. Adicionar quantidade ao LotLocation no destino
			const existingLocation = await tx.lotLocation.findUnique({
				where: {
					lotId_institutionId: {
						lotId: movement.lotId,
						institutionId: movement.destinationId
					}
				}
			});

			if (existingLocation) {
				await tx.lotLocation.update({
					where: { id: existingLocation.id },
					data: { quantity: { increment: actualQuantityReceived } }
				});
			} else {
				await tx.lotLocation.create({
					data: {
						lotId: movement.lotId,
						institutionId: movement.destinationId,
						quantity: actualQuantityReceived
					}
				});
			}

			// 3. Se houve divergência, criar alerta
			if (hasDivergence) {
				const difference = movement.quantity - actualQuantityReceived;
				await tx.alert.create({
					data: {
						type: 'INCIDENT',
						severity: 'HIGH',
						source: 'SYSTEM',
						movementId: id,
						lotId: movement.lotId,
						message: `Divergência no recebimento: Enviado ${movement.quantity}, Recebido ${actualQuantityReceived}. Diferença: ${difference} unidades.`
					}
				});
			}

			// 4. Atualizar histórico do lote
			const lotForHistory = await tx.lot.findUnique({ where: { id: movement.lotId } });
			if (lotForHistory) {
				const history = (lotForHistory.history as any) || [];
				history.push({
					date: new Date().toISOString(),
					action: hasDivergence ? 'Recebido com Divergência' : 'Recebido',
					description: hasDivergence
						? `Confirmado recebimento de ${actualQuantityReceived}/${movement.quantity} unidades em ${movement.destination.name}`
						: `Confirmado recebimento de ${actualQuantityReceived} unidades em ${movement.destination.name}`,
					type: hasDivergence ? 'error' : 'success'
				});

				// Verificar se todo o lote foi distribuído
				const totalInLocations = await tx.lotLocation.aggregate({
					where: { lotId: movement.lotId, quantity: { gt: 0 } },
					_sum: { quantity: true }
				});

				const inTransitMovements = await tx.movement.count({
					where: {
						lotId: movement.lotId,
						status: 'IN_TRANSIT',
						confirmed: false
					}
				});

				let newStatus = lotForHistory.status;
				if (inTransitMovements === 0) {
					newStatus = 'DISTRIBUTED';
				}

				await tx.lot.update({
					where: { id: movement.lotId },
					data: {
						status: newStatus,
						history: history as any
					}
				});
			}

			// 5. Atualizar stocks
			await this.updateStocksInTransaction(tx, movement, actualQuantityReceived);

			return updated;
		});

		// Limpar cache
		await this.clearCache(id);

		return updatedMovement as MovementWithRelations;
	}

	/**
	 * Atualizar stocks após confirmação (dentro da transação)
	 */
	private async updateStocksInTransaction(
		tx: Prisma.TransactionClient,
		movement: MovementWithRelations,
		quantityReceived: number
	) {
		const { lot, destinationId } = movement;

		// ⚠️ IMPORTANTE: A dedução do stock na origem já foi feita na criação da movimentação
		// Aqui apenas adicionamos ao stock do destino

		// Stock do destino (incremento)
		let destinationStock = await tx.stock.findUnique({
			where: {
				institutionId_disciplineId_classId: {
					institutionId: destinationId,
					disciplineId: lot.discipline.id,
					classId: lot.schoolClass.id
				}
			}
		});

		if (!destinationStock) {
			destinationStock = await tx.stock.create({
				data: {
					institutionId: destinationId,
					disciplineId: lot.discipline.id,
					classId: lot.schoolClass.id,
					quantity: 0
				}
			});
		}

		await tx.stock.update({
			where: { id: destinationStock.id },
			data: { quantity: { increment: quantityReceived } }
		});

		await tx.stockHistory.create({
			data: {
				stockId: destinationStock.id,
				action: 'ENTRY',
				quantity: quantityReceived,
				origin: movement.origin.name,
				responsible: 'Sistema',
				description: `Entrada: ${lot.discipline.name} - ${lot.schoolClass.name} (Lote ${lot.code})`,
				relatedId: movement.id
			}
		});
	}

	/**
	 * Atualizar status da movimentação
	 */
	async updateMovementStatus(id: string, status: MovementStatus, justification?: string): Promise<MovementWithRelations> {
		const movement = await this.getMovementById(id);

		const updatedMovement = await prisma.movement.update({
			where: { id },
			data: {
				status,
				justification: justification || movement.justification
			},
			include: {
				lot: { include: { discipline: true, schoolClass: true } },
				origin: true,
				destination: true,
				alerts: true
			}
		});

		if (status === 'DELAYED') {
			await this.createAlert(id, justification || 'Movimentação atrasada');
		}

		// Se cancelado, devolver quantidade à origem
		if (status === 'CANCELLED' && movement.status === 'IN_TRANSIT') {
			await prisma.lotLocation.update({
				where: {
					lotId_institutionId: {
						lotId: movement.lotId,
						institutionId: movement.originId
					}
				},
				data: { quantity: { increment: movement.quantity } }
			});
		}

		await this.clearCache(id);

		return updatedMovement as MovementWithRelations;
	}

	/**
	 * Criar alerta para uma movimentação
	 */
	async createAlert(movementId: string, message: string) {
		const alert = await prisma.alert.create({
			data: {
				type: 'DELAY',
				severity: 'HIGH',
				source: 'SYSTEM',
				movementId,
				message
			}
		});

		await this.clearCache(movementId);
		return alert;
	}

	/**
	 * Obter estatísticas das movimentações
	 */
	async getMovementStatistics() {
		const cacheKey = `${this.cachePrefix}stats`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		const [total, inTransit, delivered, delayed, cancelled, totalQuantityInTransit] = await Promise.all([
			prisma.movement.count(),
			prisma.movement.count({ where: { status: 'IN_TRANSIT' } }),
			prisma.movement.count({ where: { status: 'DELIVERED' } }),
			prisma.movement.count({ where: { status: 'DELAYED' } }),
			prisma.movement.count({ where: { status: 'CANCELLED' } }),
			prisma.movement.aggregate({
				where: { status: 'IN_TRANSIT', confirmed: false },
				_sum: { quantity: true }
			})
		]);

		const stats = {
			total,
			byStatus: { inTransit, delivered, delayed, cancelled },
			quantityInTransit: totalQuantityInTransit._sum.quantity || 0
		};

		await safeSet(cacheKey, JSON.stringify(stats), 'EX', 300);
		return stats;
	}

	/**
	 * Obter IDs de instituições descendentes (recursivo)
	 */
	private async getDescendantIds(institutionId: string): Promise<string[]> {
		const descendants = await prisma.institution.findMany({
			where: { parentId: institutionId },
			select: { id: true }
		});

		const ids = [institutionId, ...descendants.map(d => d.id)];

		for (const descendant of descendants) {
			const furtherDescendants = await this.getDescendantIds(descendant.id);
			ids.push(...furtherDescendants.filter(id => !ids.includes(id)));
		}

		return ids;
	}

	/**
	 * Verificar movimentações atrasadas e criar alertas
	 */
	async checkDelayedMovements() {
		const now = new Date();

		const delayedMovements = await prisma.movement.findMany({
			where: {
				status: 'IN_TRANSIT',
				expectedArrival: { lt: now }
			},
			include: {
				lot: true,
				origin: true,
				destination: true
			}
		});

		for (const movement of delayedMovements) {
			const daysDelayed = Math.floor(
				(now.getTime() - movement.expectedArrival.getTime()) / (1000 * 60 * 60 * 24)
			);

			await prisma.movement.update({
				where: { id: movement.id },
				data: { status: 'DELAYED' }
			});

			await this.createAlert(
				movement.id,
				`Movimentação ${movement.code} atrasada há ${daysDelayed} dia(s). Data prevista: ${movement.expectedArrival.toLocaleDateString('pt-BR')}`
			);

			try {
				const destinationUsers = await prisma.user.findMany({
					where: { institutionId: movement.destinationId, active: true },
					select: { email: true, name: true }
				});

				for (const user of destinationUsers) {
					await sendDelayedMovementAlert(
						user.email,
						user.name,
						movement.code,
						movement.origin.name,
						movement.destination.name,
						movement.expectedArrival.toLocaleDateString('pt-BR'),
						daysDelayed
					);
				}
			} catch (emailError) {
				console.error('❌ Erro ao enviar emails de alerta:', emailError);
			}
		}

		return delayedMovements.length;
	}

	/**
	 * Limpar cache
	 */
	private async clearCache(id?: string) {
		if (id) {
			await safeDel(`${this.cachePrefix}${id}`);
		}
		await safeDel(`${this.cachePrefix}stats`);
		const keys = await safeKeys(`${this.cachePrefix}list:*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}
}

export const movementService = new MovementService();
