import { prisma } from '../../utils/prisma.utils';
import { safeGet, safeSet, safeDel, safeKeys, safeSetex } from '../../utils/redis';
import {
	CreateAlertInput,
	CreateSystemAlertInput,
	ListAlertsQuery,
	ResolveAlertInput
} from '../../schema/ministry/alert.schema';
import { AlertListResponse, AlertStatistics, AlertWithRelations } from '../../types/ministry/alert.types';
import { AlertType, AlertSeverity, AlertSource } from '@prisma/client';

class AlertService {
	private readonly CACHE_PREFIX = 'alert:';
	private readonly CACHE_TTL = 900; // 15 minutos

	/**
	 * Criar alerta manual
	 */
	async createManualAlert(data: CreateAlertInput): Promise<AlertWithRelations> {
		// Validar que ao menos um relacionamento foi fornecido
		if (!data.movementId && !data.lotId && !data.stockId && !data.requestId) {
			throw new Error('Alerta deve estar relacionado a pelo menos uma entidade (movimento, lote, stock ou pedido)');
		}

		const alert = await prisma.alert.create({
			data: {
				type: data.type,
				severity: data.severity || 'MEDIUM',
				source: 'MANUAL',
				message: data.message,
				location: data.location,
				movementId: data.movementId,
				lotId: data.lotId,
				stockId: data.stockId,
				requestId: data.requestId,
			},
			include: this.getIncludeRelations(),
		});

		// Invalidar cache
		await this.invalidateCache();

		return alert;
	}

	/**
	 * Criar alerta do sistema (automático)
	 * Usado internamente por outros services
	 */
	async createSystemAlert(data: CreateSystemAlertInput): Promise<AlertWithRelations> {
		const alert = await prisma.alert.create({
			data: {
				type: data.type,
				severity: data.severity,
				source: 'SYSTEM',
				message: data.message,
				location: data.location,
				movementId: data.movementId,
				lotId: data.lotId,
				stockId: data.stockId,
				requestId: data.requestId,
			},
			include: this.getIncludeRelations(),
		});

		// Invalidar cache
		await this.invalidateCache();

		return alert;
	}

	/**
	 * Listar alertas com filtros e paginação
	 */
	async listAlerts(query: ListAlertsQuery): Promise<AlertListResponse> {
		const { page, limit, search, type, severity, source, resolved, movementId, lotId, stockId, requestId } = query;

		// Construir filtros
		const where: any = {};

		if (type) where.type = type;
		if (severity) where.severity = severity;
		if (source) where.source = source;
		if (resolved !== undefined) where.resolved = resolved;
		if (movementId) where.movementId = movementId;
		if (lotId) where.lotId = lotId;
		if (stockId) where.stockId = stockId;
		if (requestId) where.requestId = requestId;

		if (search) {
			where.OR = [
				{ message: { contains: search } },
				{ location: { contains: search } },
			];
		}

		// Buscar alertas
		const [alerts, total] = await Promise.all([
			prisma.alert.findMany({
				where,
				include: this.getIncludeRelations(),
				orderBy: [
					{ resolved: 'asc' }, // Não resolvidos primeiro
					{ severity: 'desc' }, // Alta severidade primeiro
					{ createdAt: 'desc' }, // Mais recentes primeiro
				],
				skip: (page - 1) * limit,
				take: limit,
			}),
			prisma.alert.count({ where }),
		]);

		return {
			data: alerts,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit),
			},
		};
	}

	/**
	 * Obter alerta por ID
	 */
	async getAlertById(id: string): Promise<AlertWithRelations> {
		const alert = await prisma.alert.findUnique({
			where: { id },
			include: this.getIncludeRelations(),
		});

		if (!alert) {
			throw new Error('Alerta não encontrado');
		}

		return alert;
	}

	/**
	 * Marcar alerta como resolvido
	 */
	async resolveAlert(id: string, data: ResolveAlertInput): Promise<AlertWithRelations> {
		const alert = await this.getAlertById(id);

		if (alert.resolved) {
			throw new Error('Alerta já foi resolvido');
		}

		const updatedAlert = await prisma.alert.update({
			where: { id },
			data: {
				resolved: true,
				resolvedAt: new Date(),
				resolvedBy: data.resolvedBy,
			},
			include: this.getIncludeRelations(),
		});

		// Invalidar cache
		await this.invalidateCache();

		return updatedAlert;
	}

	/**
	 * Obter estatísticas de alertas
	 */
	async getStatistics(): Promise<AlertStatistics> {
		const cacheKey = `${this.CACHE_PREFIX}statistics`;

		// Tentar buscar do cache
		const cached = await safeGet(cacheKey);
		if (cached) {
			return JSON.parse(cached);
		}

		// Buscar dados do banco
		const [
			total,
			byType,
			bySeverity,
			bySource,
			resolved,
			unresolvedHigh,
		] = await Promise.all([
			prisma.alert.count(),
			prisma.alert.groupBy({
				by: ['type'],
				_count: true,
			}),
			prisma.alert.groupBy({
				by: ['severity'],
				_count: true,
			}),
			prisma.alert.groupBy({
				by: ['source'],
				_count: true,
			}),
			prisma.alert.count({ where: { resolved: true } }),
			prisma.alert.count({ where: { resolved: false, severity: 'HIGH' } }),
		]);

		// Montar estatísticas
		const statistics: AlertStatistics = {
			total,
			byType: {
				DELAY: 0,
				INCIDENT: 0,
				NO_STOCK: 0,
				OTHER: 0,
			},
			bySeverity: {
				HIGH: 0,
				MEDIUM: 0,
				LOW: 0,
			},
			bySource: {
				SYSTEM: 0,
				MANUAL: 0,
			},
			resolved,
			unresolved: total - resolved,
			unresolvedHigh,
		};

		// Preencher contagens
		byType.forEach(item => {
			statistics.byType[item.type as AlertType] = item._count;
		});

		bySeverity.forEach(item => {
			statistics.bySeverity[item.severity as AlertSeverity] = item._count;
		});

		bySource.forEach(item => {
			statistics.bySource[item.source as AlertSource] = item._count;
		});

		// Cachear por 15 minutos
		await safeSet(cacheKey, JSON.stringify(statistics), 'EX', this.CACHE_TTL);

		return statistics;
	}

	/**
	 * Criar alerta de atraso para movimento
	 */
	async createDelayAlert(movementId: string, message: string, location?: string): Promise<AlertWithRelations> {
		return this.createSystemAlert({
			type: 'DELAY',
			severity: 'MEDIUM',
			message,
			location,
			movementId,
		});
	}

	/**
	 * Criar alerta de falta de stock
	 */
	async createNoStockAlert(stockId: string, requestId: string, message: string, location: string): Promise<AlertWithRelations> {
		return this.createSystemAlert({
			type: 'NO_STOCK',
			severity: 'HIGH',
			message,
			location,
			stockId,
			requestId,
		});
	}

	/**
	 * Verificar alertas não resolvidos de alta prioridade
	 */
	async getUnresolvedHighPriorityAlerts(): Promise<AlertWithRelations[]> {
		return prisma.alert.findMany({
			where: {
				resolved: false,
				severity: 'HIGH',
			},
			include: this.getIncludeRelations(),
			orderBy: { createdAt: 'desc' },
		});
	}

	/**
	 * Definir relacionamentos a incluir
	 */
	private getIncludeRelations() {
		return {
			movement: {
				select: {
					id: true,
					code: true,
					origin: { select: { name: true } },
					destination: { select: { name: true } },
				},
			},
			lot: {
				select: {
					id: true,
					code: true,
				},
			},
			stock: {
				select: {
					id: true,
					institution: { select: { name: true } },
				},
			},
			request: {
				select: {
					id: true,
					quantity: true,
					status: true,
				},
			},
		};
	}

	/**
	 * Invalidar cache de alertas
	 */
	private async invalidateCache(): Promise<void> {
		const keys = await safeKeys(`${this.CACHE_PREFIX}*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}
}

export const alertService = new AlertService();
