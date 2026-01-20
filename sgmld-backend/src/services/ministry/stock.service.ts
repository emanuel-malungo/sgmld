import { prisma } from '../../utils/prisma.utils';
import { safeGet, safeSet, safeDel, safeKeys, safeSetex } from '../../utils/redis';
import { Prisma, StockActionType } from '@prisma/client';
import { StockWithRelations, StockHistoryItem, StockStatistics } from '../../types/ministry/stock.types';

interface ListStockOptions {
	page?: number;
	limit?: number;
	institutionId?: string;
	disciplineId?: string;
	classId?: string;
	search?: string;
}

interface ListStockHistoryOptions {
	page?: number;
	limit?: number;
	institutionId?: string;
	action?: StockActionType;
	search?: string;
	startDate?: Date;
	endDate?: Date;
}

interface ManualAdjustmentInput {
	institutionId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	reason: string;
	responsible: string;
}

export class StockService {
	private cachePrefix = 'stock:';
	private cacheTTL = 3600; // 1 hora

	/**
	 * Listar stocks com filtros e paginação
	 */
	async listStocks(options: ListStockOptions = {}) {
		const {
			page = 1,
			limit = 10,
			institutionId,
			disciplineId,
			classId,
			search
		} = options;

		const skip = (page - 1) * limit;

		// Construir filtros
		const where: Prisma.StockWhereInput = {};

		if (institutionId) {
			where.institutionId = institutionId;
		}

		if (disciplineId) {
			where.disciplineId = disciplineId;
		}

		if (classId) {
			where.classId = classId;
		}

		if (search) {
			where.OR = [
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
				},
				{
					institution: {
						name: {
							contains: search
						}
					}
				}
			];
		}

		// Buscar stocks
		const [stocks, total] = await Promise.all([
			prisma.stock.findMany({
				where,
				skip,
				take: limit,
				include: {
					institution: true,
					discipline: true,
					schoolClass: true
				},
				orderBy: {
					updatedAt: 'desc'
				}
			}),
			prisma.stock.count({ where })
		]);

		return {
			data: stocks as StockWithRelations[],
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Obter stock de uma instituição específica
	 */
	async getStockByInstitution(institutionId: string) {
		// Tentar buscar no cache
		const cacheKey = `${this.cachePrefix}institution:${institutionId}`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		// Validar instituição
		const institution = await prisma.institution.findUnique({
			where: { id: institutionId }
		});

		if (!institution) {
			throw new Error('Instituição não encontrada.');
		}

		// Buscar stocks
		const stocks = await prisma.stock.findMany({
			where: {
				institutionId
			},
			include: {
				institution: true,
				discipline: true,
				schoolClass: true
			},
			orderBy: [
				{ discipline: { name: 'asc' } },
				{ schoolClass: { name: 'asc' } }
			]
		});

		const result = {
			institution: {
				id: institution.id,
				name: institution.name,
				type: institution.type
			},
			stocks: stocks as StockWithRelations[]
		};

		// Cachear
		await safeSet(cacheKey, JSON.stringify(result), 'EX', this.cacheTTL);

		return result;
	}

	/**
	 * Obter detalhes de um stock específico
	 */
	async getStockById(id: string): Promise<StockWithRelations> {
		const stock = await prisma.stock.findUnique({
			where: { id },
			include: {
				institution: true,
				discipline: true,
				schoolClass: true
			}
		});

		if (!stock) {
			throw new Error('Stock não encontrado.');
		}

		return stock as StockWithRelations;
	}

	/**
	 * Obter ou criar stock
	 * Usado internamente pelos serviços de movimentação
	 */
	async getOrCreateStock(institutionId: string, disciplineId: string, classId: string) {
		let stock = await prisma.stock.findUnique({
			where: {
				institutionId_disciplineId_classId: {
					institutionId,
					disciplineId,
					classId
				}
			}
		});

		if (!stock) {
			stock = await prisma.stock.create({
				data: {
					institutionId,
					disciplineId,
					classId,
					quantity: 0
				}
			});
		}

		return stock;
	}

	/**
	 * Decrementar stock (Uso interno: Envio de lote/Aprovação)
	 */
	async decreaseStock(institutionId: string, disciplineId: string, classId: string, quantity: number, responsible: string, reason: string): Promise<StockWithRelations> {
		const stock = await this.getOrCreateStock(institutionId, disciplineId, classId);

		if (stock.quantity < quantity) {
			throw new Error('Stock insuficiente para realizar a operação.');
		}

		const newQuantity = stock.quantity - quantity;

		const updatedStock = await prisma.stock.update({
			where: { id: stock.id },
			data: { quantity: newQuantity },
			include: {
				institution: true,
				discipline: true,
				schoolClass: true
			}
		});

		await this.addStockHistory({
			stockId: stock.id,
			action: 'EXIT',
			quantity: quantity,
			origin: 'Sistema (Envio)',
			responsible,
			description: reason
		});

		await this.clearCache(institutionId);

		return updatedStock as StockWithRelations;
	}

	/**
	 * ⚠️ REGRA CRÍTICA: Ajuste manual de stock
	 * Apenas para casos excepcionais (perdas, danos, auditorias)
	 * Requer justificativa obrigatória
	 */
	async manualStockAdjustment(data: ManualAdjustmentInput, userId: string) {
		// Validar permissões do usuário
		const user = await prisma.user.findUnique({
			where: { id: userId },
			include: { institution: true }
		});

		if (!user) {
			throw new Error('Usuário não encontrado.');
		}

		// Apenas ministério pode fazer ajustes manuais
		if (user.institution.type !== 'MINISTRY') {
			throw new Error('Apenas o Ministério pode fazer ajustes manuais de stock.');
		}

		// Buscar ou criar stock
		const stock = await this.getOrCreateStock(
			data.institutionId,
			data.disciplineId,
			data.classId
		);

		// Calcular nova quantidade
		const newQuantity = stock.quantity + data.quantity;

		// ⚠️ Stock negativo é impossível
		if (newQuantity < 0) {
			throw new Error('Ajuste resultaria em stock negativo. Operação não permitida.');
		}

		// Atualizar stock
		const updatedStock = await prisma.stock.update({
			where: { id: stock.id },
			data: {
				quantity: newQuantity
			},
			include: {
				institution: true,
				discipline: true,
				schoolClass: true
			}
		});

		// Registrar no histórico
		await this.addStockHistory({
			stockId: stock.id,
			action: 'ADJUSTMENT',
			quantity: data.quantity,
			origin: 'Ajuste Manual',
			responsible: data.responsible,
			description: `Ajuste manual: ${data.reason}`
		});

		// Limpar cache
		await this.clearCache(data.institutionId);

		return updatedStock as StockWithRelations;
	}

	/**
	 * Adicionar entrada ao histórico de stock
	 * Usado internamente pelos serviços
	 */
	async addStockHistory(data: {
		stockId: string;
		action: StockActionType;
		quantity: number;
		origin: string;
		responsible: string;
		description: string;
		relatedId?: string;
	}) {
		const history = await prisma.stockHistory.create({
			data: {
				stockId: data.stockId,
				action: data.action,
				quantity: data.quantity,
				origin: data.origin,
				responsible: data.responsible,
				description: data.description,
				relatedId: data.relatedId
			}
		});

		// Limpar cache de histórico
		await this.clearHistoryCache();

		return history;
	}

	/**
	 * Listar histórico de movimentações de stock
	 */
	async listStockHistory(options: ListStockHistoryOptions = {}) {
		const {
			page = 1,
			limit = 10,
			institutionId,
			action,
			search,
			startDate,
			endDate
		} = options;

		const skip = (page - 1) * limit;

		// Construir filtros
		const where: Prisma.StockHistoryWhereInput = {};

		if (institutionId) {
			where.stock = {
				institutionId
			};
		}

		if (action) {
			where.action = action;
		}

		if (search) {
			where.OR = [
				{
					description: {
						contains: search
					}
				},
				{
					origin: {
						contains: search
					}
				},
				{
					responsible: {
						contains: search
					}
				}
			];
		}

		if (startDate || endDate) {
			where.createdAt = {};
			if (startDate) {
				where.createdAt.gte = startDate;
			}
			if (endDate) {
				where.createdAt.lte = endDate;
			}
		}

		// Buscar histórico
		const [history, total] = await Promise.all([
			prisma.stockHistory.findMany({
				where,
				skip,
				take: limit,
				include: {
					stock: {
						include: {
							discipline: true,
							schoolClass: true
						}
					}
				},
				orderBy: {
					createdAt: 'desc'
				}
			}),
			prisma.stockHistory.count({ where })
		]);

		return {
			data: history as StockHistoryItem[],
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Obter estatísticas do stock
	 */
	async getStockStatistics() {
		const cacheKey = `${this.cachePrefix}stats`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		const [
			totalItems,
			totalQuantity,
			ministryStock,
			provincialStock,
			municipalStock,
			schoolStock,
			institutionsWithStock
		] = await Promise.all([
			prisma.stock.count(),
			prisma.stock.aggregate({
				_sum: {
					quantity: true
				}
			}),
			prisma.stock.aggregate({
				where: {
					institution: {
						type: 'MINISTRY'
					}
				},
				_sum: {
					quantity: true
				}
			}),
			prisma.stock.aggregate({
				where: {
					institution: {
						type: 'PROVINCIAL'
					}
				},
				_sum: {
					quantity: true
				}
			}),
			prisma.stock.aggregate({
				where: {
					institution: {
						type: 'MUNICIPAL'
					}
				},
				_sum: {
					quantity: true
				}
			}),
			prisma.stock.aggregate({
				where: {
					institution: {
						type: 'SCHOOL'
					}
				},
				_sum: {
					quantity: true
				}
			}),
			prisma.stock.groupBy({
				by: ['institutionId']
			})
		]);

		const stats: StockStatistics = {
			totalInstitutions: institutionsWithStock.length,
			totalItems,
			totalQuantity: totalQuantity._sum.quantity || 0,
			byInstitutionType: {
				ministry: ministryStock._sum.quantity || 0,
				provincial: provincialStock._sum.quantity || 0,
				municipal: municipalStock._sum.quantity || 0,
				school: schoolStock._sum.quantity || 0
			}
		};

		// Cachear por 5 minutos
		await safeSet(cacheKey, JSON.stringify(stats), 'EX', 300);

		return stats;
	}

	/**
	 * Verificar disponibilidade de stock
	 */
	async checkStockAvailability(
		institutionId: string,
		disciplineId: string,
		classId: string,
		requiredQuantity: number
	): Promise<{ available: boolean; currentQuantity: number }> {
		const stock = await prisma.stock.findUnique({
			where: {
				institutionId_disciplineId_classId: {
					institutionId,
					disciplineId,
					classId
				}
			}
		});

		return {
			available: stock ? stock.quantity >= requiredQuantity : false,
			currentQuantity: stock?.quantity || 0
		};
	}

	/**
	 * Limpar cache
	 */
	private async clearCache(institutionId?: string) {
		if (institutionId) {
			await safeDel(`${this.cachePrefix}institution:${institutionId}`);
		}
		await safeDel(`${this.cachePrefix}stats`);
		const keys = await safeKeys(`${this.cachePrefix}list:*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}

	private async clearHistoryCache() {
		const keys = await safeKeys(`${this.cachePrefix}history:*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}
}

export const stockService = new StockService();
