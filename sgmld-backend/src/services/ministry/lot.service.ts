import { prisma } from '../../utils/prisma.utils';
import { safeGet, safeSet, safeDel, safeKeys } from '../../utils/redis';
import { LotStatus, Prisma } from '@prisma/client';
import { LotHistory, LotWithRelations, BatchLotResult } from '../../types/ministry/lot.types';
import { lotLocationService } from '../lotLocation.service';

interface CreateLotInput {
	disciplineId: string;
	classId: string;
	quantity: number;
	originId?: string;
}

interface CreateBatchLotInput {
	disciplineIds: string[];
	classIds: string[];
	quantity: number;
	originId?: string;
}

interface ListLotsOptions {
	page?: number;
	limit?: number;
	status?: LotStatus;
	search?: string;
	disciplineId?: string;
	classId?: string;
	originId?: string;
	institutionId?: string; // Para filtro hierárquico
}

export class LotService {
	private cachePrefix = 'lots:';
	private cacheTTL = 3600; // 1 hora

	/**
	 * Gerar código único para o lote (LOT-YYYY-XXX)
	 */
	private async generateLotCode(): Promise<string> {
		const year = new Date().getFullYear();
		const count = await prisma.lot.count({
			where: {
				code: {
					startsWith: `LOT-${year}-`
				}
			}
		});
		const sequence = (count + 1).toString().padStart(3, '0');
		return `LOT-${year}-${sequence}`;
	}

	/**
	 * Obter ID do Armazém Central (origem padrão)
	 */
	private async getCentralWarehouseId(): Promise<string> {
		const centralWarehouse = await prisma.institution.findFirst({
			where: {
				type: 'MINISTRY',
				name: {
					contains: 'Armazém Central'
				}
			}
		});

		if (!centralWarehouse) {
			// Se não existir, retornar o primeiro ministério encontrado
			const ministry = await prisma.institution.findFirst({
				where: { type: 'MINISTRY' }
			});

			if (!ministry) {
				throw new Error('Nenhuma instituição do tipo MINISTÉRIO encontrada.');
			}

			return ministry.id;
		}

		return centralWarehouse.id;
	}

	/**
	 * Criar histórico inicial do lote
	 */
	private createInitialHistory(): LotHistory[] {
		const now = new Date();
		return [
			{
				date: now.toISOString(),
				action: 'Lote Criado',
				description: 'Lote gerado no sistema pelo Ministério',
				type: 'system'
			}
		];
	}

	/**
	 * Criar um novo lote
	 * ⚠️ REGRA CRÍTICA: APENAS O MINISTÉRIO PODE CRIAR LOTES
	 */
	async createLot(data: CreateLotInput): Promise<LotWithRelations> {
		// Validar disciplina
		const discipline = await prisma.discipline.findUnique({
			where: { id: data.disciplineId }
		});

		if (!discipline) {
			throw new Error('Disciplina não encontrada.');
		}

		// Validar classe
		const schoolClass = await prisma.schoolClass.findUnique({
			where: { id: data.classId }
		});

		if (!schoolClass) {
			throw new Error('Classe não encontrada.');
		}

		// Definir origem (se não fornecida, usar Armazém Central)
		const originId = data.originId || await this.getCentralWarehouseId();

		// Validar origem - DEVE ser MINISTRY
		const origin = await prisma.institution.findUnique({
			where: { id: originId }
		});

		if (!origin) {
			throw new Error('Instituição de origem não encontrada.');
		}

		if (origin.type !== 'MINISTRY') {
			throw new Error('Apenas o Ministério pode criar lotes. Use movimentações para redistribuir.');
		}

		// Gerar código do lote
		const code = await this.generateLotCode();

		// Criar histórico inicial
		const history = this.createInitialHistory();

		// Criar o lote usando transação
		const result = await prisma.$transaction(async (tx) => {
			// 1. Criar o lote (quantidade total imutável)
			const lot = await tx.lot.create({
				data: {
					code,
					disciplineId: data.disciplineId,
					classId: data.classId,
					quantity: data.quantity,
					originId,
					status: 'AVAILABLE',
					history: history as any
				},
				include: {
					discipline: true,
					schoolClass: true,
					origin: true
				}
			});

			// 2. Criar registro de localização inicial (100% no Armazém Central)
			await tx.lotLocation.create({
				data: {
					lotId: lot.id,
					institutionId: originId,
					quantity: data.quantity
				}
			});

			// 3. Atualizar ou criar registro de Stock (tabela consolidada)
			const existingStock = await tx.stock.findUnique({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: originId,
						disciplineId: data.disciplineId,
						classId: data.classId
					}
				}
			});

			if (existingStock) {
				// Atualizar stock existente
				await tx.stock.update({
					where: {
						id: existingStock.id
					},
					data: {
						quantity: {
							increment: data.quantity
						}
					}
				});
			} else {
				// Criar novo stock
				await tx.stock.create({
					data: {
						institutionId: originId,
						disciplineId: data.disciplineId,
						classId: data.classId,
						quantity: data.quantity
					}
				});
			}

			// 4. Registrar no histórico do Stock
			const stockForHistory = existingStock || (await tx.stock.findUnique({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: originId,
						disciplineId: data.disciplineId,
						classId: data.classId
					}
				}
			}));

			if (stockForHistory) {
				await tx.stockHistory.create({
					data: {
						stockId: stockForHistory.id,
						action: 'ENTRY',
						quantity: data.quantity,
						origin: 'Armazém Central',
						responsible: 'Sistema',
						description: `Criação de lote ${code}`,
						relatedId: lot.id
					}
				});
			}

			return lot;
		});

		// Limpar cache
		await this.clearCache();

		return {
			...result,
			history
		} as LotWithRelations;
	}

	/**
	 * Criar múltiplos lotes em batch (produto cartesiano de disciplinas x classes)
	 */
	async createBatchLots(data: CreateBatchLotInput): Promise<BatchLotResult> {
		// Validar disciplinas
		const disciplines = await prisma.discipline.findMany({
			where: {
				id: {
					in: data.disciplineIds
				}
			}
		});

		if (disciplines.length !== data.disciplineIds.length) {
			throw new Error('Uma ou mais disciplinas não foram encontradas.');
		}

		// Validar classes
		const classes = await prisma.schoolClass.findMany({
			where: {
				id: {
					in: data.classIds
				}
			}
		});

		if (classes.length !== data.classIds.length) {
			throw new Error('Uma ou mais classes não foram encontradas.');
		}

		// Definir origem
		const originId = data.originId || await this.getCentralWarehouseId();

		// Validar origem - DEVE ser MINISTRY
		const origin = await prisma.institution.findUnique({
			where: { id: originId }
		});

		if (!origin || origin.type !== 'MINISTRY') {
			throw new Error('Apenas o Ministério pode criar lotes.');
		}

		const history = this.createInitialHistory();

		// Gerar código base e contador inicial
		const year = new Date().getFullYear();
		const currentCount = await prisma.lot.count({
			where: {
				code: {
					startsWith: `LOT-${year}-`
				}
			}
		});

		let sequenceNumber = currentCount + 1;
		const createdLots: any[] = [];

		// Criar lotes em transação
		await prisma.$transaction(async (tx) => {
			for (const discipline of disciplines) {
				for (const schoolClass of classes) {
					const code = `LOT-${year}-${sequenceNumber.toString().padStart(3, '0')}`;
					sequenceNumber++;

					// Criar lote
					const lot = await tx.lot.create({
						data: {
							code,
							disciplineId: discipline.id,
							classId: schoolClass.id,
							quantity: data.quantity,
							originId,
							status: 'AVAILABLE',
							history: history as any
						},
						include: {
							discipline: true,
							schoolClass: true,
							origin: true
						}
					});

					// Criar localização inicial
					await tx.lotLocation.create({
						data: {
							lotId: lot.id,
							institutionId: originId,
							quantity: data.quantity
						}
					});

					// Atualizar ou criar Stock
					const existingStock = await tx.stock.findUnique({
						where: {
							institutionId_disciplineId_classId: {
								institutionId: originId,
								disciplineId: discipline.id,
								classId: schoolClass.id
							}
						}
					});

					if (existingStock) {
						await tx.stock.update({
							where: { id: existingStock.id },
							data: {
								quantity: {
									increment: data.quantity
								}
							}
						});

						// Registrar histórico
						await tx.stockHistory.create({
							data: {
								stockId: existingStock.id,
								action: 'ENTRY',
								quantity: data.quantity,
								origin: 'Armazém Central',
								responsible: 'Sistema',
								description: `Criação de lote ${code}`,
								relatedId: lot.id
							}
						});
					} else {
						const newStock = await tx.stock.create({
							data: {
								institutionId: originId,
								disciplineId: discipline.id,
								classId: schoolClass.id,
								quantity: data.quantity
							}
						});

						// Registrar histórico
						await tx.stockHistory.create({
							data: {
								stockId: newStock.id,
								action: 'ENTRY',
								quantity: data.quantity,
								origin: 'Armazém Central',
								responsible: 'Sistema',
								description: `Criação de lote ${code}`,
								relatedId: lot.id
							}
						});
					}

					createdLots.push({
						...lot,
						history
					});
				}
			}
		});

		// Limpar cache
		await this.clearCache();

		return {
			success: true,
			created: createdLots.length,
			lots: createdLots
		};
	}

	/**
	 * Listar lotes com filtros e paginação
	 */
	async listLots(options: ListLotsOptions = {}) {
		const {
			page = 1,
			limit = 10,
			status,
			search,
			disciplineId,
			classId,
			originId,
			institutionId
		} = options;

		const skip = (page - 1) * limit;

		// Construir filtros
		const where: Prisma.LotWhereInput = {};

		// 🔒 VISIBILIDADE HIERÁRQUICA: Filtrar por nível institucional
		if (institutionId) {
			const institution = await prisma.institution.findUnique({
				where: { id: institutionId }
			});

			if (institution) {
				if (institution.type === 'MINISTRY') {
					// Ministério vê todos os lotes
				} else {
					// Outros níveis vêem lotes onde têm alguma quantidade
					where.locations = {
						some: {
							institutionId: institutionId,
							quantity: { gt: 0 }
						}
					};
				}
			}
		}

		if (status) {
			where.status = status;
		}

		if (disciplineId) {
			where.disciplineId = disciplineId;
		}

		if (classId) {
			where.classId = classId;
		}

		if (originId) {
			where.originId = originId;
		}

		if (search) {
			where.OR = [
				{
					code: {
						contains: search
					}
				},
				{
					discipline: {
						name: {
							contains: search
						}
					}
				},
				{
					schoolClass: {
						name: {
							contains: search
						}
					}
				}
			];
		}

		// Buscar lotes
		const [lots, total, movements] = await Promise.all([
			prisma.lot.findMany({
				where,
				skip,
				take: limit,
				include: {
					discipline: true,
					schoolClass: true,
					origin: true,
					locations: {
						include: {
							institution: {
								select: {
									id: true,
									name: true,
									type: true
								}
							}
						}
					}
				},
				orderBy: {
					createdAt: 'desc'
				}
			}),
			prisma.lot.count({ where }),
			prisma.movement.findMany({
				where: {
					lotId: { in: (await prisma.lot.findMany({ where, select: { id: true }, skip, take: limit })).map(l => l.id) },
					status: 'IN_TRANSIT',
					confirmed: false
				}
			})
		]);

		return {
			data: lots.map(lot => {
				const lotMovements = movements.filter(m => m.lotId === lot.id);
				const inTransitQuantity = lotMovements.reduce((sum, m) => sum + m.quantity, 0);
				const totalInLocations = lot.locations.reduce((sum, loc) => sum + loc.quantity, 0);

				return {
					...lot,
					history: (lot.history as any) || [],
					distribution: {
						totalQuantity: lot.quantity,
						distributed: totalInLocations,
						inTransit: inTransitQuantity,
						locations: lot.locations.map(loc => ({
							institutionId: loc.institution.id,
							institutionName: loc.institution.name,
							institutionType: loc.institution.type,
							quantity: loc.quantity
						}))
					}
				};
			}),
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Obter detalhes de um lote específico com distribuição completa
	 */
	async getLotById(id: string): Promise<LotWithRelations> {
		// Tentar buscar no cache
		const cacheKey = `${this.cachePrefix}${id}`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		// Buscar no banco
		const lot = await prisma.lot.findUnique({
			where: { id },
			include: {
				discipline: true,
				schoolClass: true,
				origin: true,
				movements: {
					orderBy: {
						createdAt: 'desc'
					},
					include: {
						origin: true,
						destination: true
					}
				},
				locations: {
					include: {
						institution: {
							select: {
								id: true,
								name: true,
								type: true
							}
						}
					}
				}
			}
		});

		if (!lot) {
			throw new Error('Lote não encontrado.');
		}

		// Calcular estatísticas de distribuição
		const totalInLocations = lot.locations.reduce((sum, loc) => sum + loc.quantity, 0);
		const inTransitMovements = lot.movements.filter(m => m.status === 'IN_TRANSIT' && !m.confirmed);
		const inTransitQuantity = inTransitMovements.reduce((sum, m) => sum + m.quantity, 0);

		const lotWithHistory: LotWithRelations = {
			...lot,
			history: (lot.history as any) || [],
			distribution: {
				totalQuantity: lot.quantity,
				distributed: totalInLocations,
				inTransit: inTransitQuantity,
				locations: lot.locations.map(loc => ({
					institutionId: loc.institution.id,
					institutionName: loc.institution.name,
					institutionType: loc.institution.type,
					quantity: loc.quantity
				}))
			}
		};

		// Cachear
		await safeSet(cacheKey, JSON.stringify(lotWithHistory), 'EX', this.cacheTTL);

		return lotWithHistory;
	}

	/**
	 * Atualizar status do lote
	 */
	async updateLotStatus(id: string, status: LotStatus, actionDescription?: string): Promise<LotWithRelations> {
		const lot = await this.getLotById(id);

		// Criar entrada no histórico
		const newHistoryEntry: LotHistory = {
			date: new Date().toISOString(),
			action: this.getStatusActionName(status),
			description: actionDescription || this.getStatusDescription(status),
			type: this.getStatusHistoryType(status)
		};

		const updatedHistory = [...(lot.history || []), newHistoryEntry];

		// Atualizar lote
		const updatedLot = await prisma.lot.update({
			where: { id },
			data: {
				status,
				history: updatedHistory as any
			},
			include: {
				discipline: true,
				schoolClass: true,
				origin: true
			}
		});

		// Limpar cache
		await this.clearCache(id);

		return {
			...updatedLot,
			history: updatedHistory
		} as LotWithRelations;
	}

	/**
	 * Adicionar entrada manual ao histórico do lote
	 */
	async addHistoryEntry(id: string, entry: Omit<LotHistory, 'date'>): Promise<LotWithRelations> {
		const lot = await this.getLotById(id);

		const newHistoryEntry: LotHistory = {
			date: new Date().toISOString(),
			...entry
		};

		const updatedHistory = [...(lot.history || []), newHistoryEntry];

		const updatedLot = await prisma.lot.update({
			where: { id },
			data: {
				history: updatedHistory as any
			},
			include: {
				discipline: true,
				schoolClass: true,
				origin: true
			}
		});

		// Limpar cache
		await this.clearCache(id);

		return {
			...updatedLot,
			history: updatedHistory
		} as LotWithRelations;
	}

	/**
	 * Obter estatísticas dos lotes
	 */
	async getLotStatistics() {
		const cacheKey = `${this.cachePrefix}stats`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		const [total, available, pending, distributed, exhausted, totalQuantity] = await Promise.all([
			prisma.lot.count(),
			prisma.lot.count({ where: { status: 'AVAILABLE' } }),
			prisma.lot.count({ where: { status: 'PENDING' } }),
			prisma.lot.count({ where: { status: 'DISTRIBUTED' } }),
			prisma.lot.count({ where: { status: 'EXHAUSTED' } }),
			prisma.lot.aggregate({
				_sum: {
					quantity: true
				}
			})
		]);

		// Calcular quantidade em trânsito
		const inTransit = await prisma.movement.aggregate({
			where: {
				status: 'IN_TRANSIT',
				confirmed: false
			},
			_sum: {
				quantity: true
			}
		});

		const stats = {
			total,
			byStatus: {
				available,
				pending,
				distributed,
				exhausted
			},
			totalBooks: totalQuantity._sum.quantity || 0,
			inTransit: inTransit._sum.quantity || 0
		};

		// Cachear por 5 minutos
		await safeSet(cacheKey, JSON.stringify(stats), 'EX', 300);

		return stats;
	}

	/**
	 * Obter distribuição de um lote por localização
	 */
	async getLotDistribution(lotId: string) {
		return lotLocationService.getLotDistribution(lotId);
	}

	/**
	 * Helpers privados
	 */
	private getStatusActionName(status: LotStatus): string {
		const actions: Record<LotStatus, string> = {
			AVAILABLE: 'Lote Disponível',
			PENDING: 'Em Trânsito',
			DISTRIBUTED: 'Distribuído',
			EXHAUSTED: 'Esgotado'
		};
		return actions[status];
	}

	private getStatusDescription(status: LotStatus): string {
		const descriptions: Record<LotStatus, string> = {
			AVAILABLE: 'Lote disponível para distribuição',
			PENDING: 'Lote em processo de transporte',
			DISTRIBUTED: 'Lote entregue ao destino',
			EXHAUSTED: 'Lote totalmente consumido'
		};
		return descriptions[status];
	}

	private getStatusHistoryType(status: LotStatus): LotHistory['type'] {
		const types: Record<LotStatus, LotHistory['type']> = {
			AVAILABLE: 'system',
			PENDING: 'transport',
			DISTRIBUTED: 'success',
			EXHAUSTED: 'system'
		};
		return types[status];
	}

	/**
	 * Limpar cache
	 */
	private async clearCache(id?: string) {
		if (id) {
			await safeDel(`${this.cachePrefix}${id}`);
		}
		await safeDel(`${this.cachePrefix}stats`);
		// Limpar cache de listagem
		const keys = await safeKeys(`${this.cachePrefix}list:*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}
}

export const lotService = new LotService();
