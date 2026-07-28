import { prisma } from '../../utils/prisma.utils';
import { safeGet, safeSet, safeDel, safeKeys, safeSetex } from '../../utils/redis';
import { RequestStatus, AlertType, AlertSeverity, AlertSource } from '@prisma/client';
import { sendStockUnavailableEmail, sendRequestApprovedEmail } from '../../utils/email.utils';

interface CreateRequestInput {
	requesterId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
}

interface ListRequestsOptions {
	page?: number;
	limit?: number;
	status?: RequestStatus;
	search?: string; // Pesquisa por escola, disciplina ou classe
}

export class RequestService {
	private cachePrefix = 'requests:';
	private cacheTTL = 3600; // 1 hora

	/**
	 * Criar um novo pedido/solicitação
	 */
	async createRequest(data: CreateRequestInput) {
		// Validar se o solicitante é uma escola
		const requester = await prisma.institution.findUnique({
			where: { id: data.requesterId },
			include: { users: true }
		});

		if (!requester) {
			throw new Error('Instituição solicitante não encontrada.');
		}

		if (requester.type === 'MINISTRY') {
			throw new Error('O Ministério não cria pedidos, apenas distribui.');
		}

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

		// Validar quantidade
		if (data.quantity <= 0) {
			throw new Error('Quantidade deve ser maior que zero.');
		}

		// Criar pedido com status PENDING
		const request = await prisma.request.create({
			data: {
				requesterId: data.requesterId,
				disciplineId: data.disciplineId,
				classId: data.classId,
				quantity: data.quantity,
				status: 'PENDING'
			},
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});

		// Invalidar cache de listagem
		await this.invalidateListCache();

		return request;
	}

	/**
	 * Listar pedidos com filtros e paginação
	 */
	async listRequests(institutionId: string, options: ListRequestsOptions = {}) {
		const page = options.page || 1;
		const limit = options.limit || 10;
		const skip = (page - 1) * limit;

		// Verificar instituição
		const institution = await prisma.institution.findUnique({
			where: { id: institutionId }
		});

		if (!institution) {
			throw new Error('Instituição não encontrada.');
		}

		// Construir chave de cache
		const cacheKey = `${this.cachePrefix}list:${institutionId}:p${page}:l${limit}:s${options.status || 'all'}:q${options.search || ''}`;

		// Tentar obter do cache
		const cachedData = await safeGet(cacheKey);
		if (cachedData) {
			return JSON.parse(cachedData);
		}

		// Construir filtro
		const where: any = {};

		// De acordo com a hierarquia, filtrar pedidos visíveis
		if (institution.type === 'MINISTRY') {
			// Ministério vê todos os pedidos
		} else if (institution.type === 'PROVINCIAL') {
			// Província vê pedidos de seus municípios e escolas
			const municipalitiesIds = await this.getDescendantIds(institutionId);
			where.requesterId = { in: municipalitiesIds };
		} else if (institution.type === 'MUNICIPAL') {
			// Município vê pedidos de suas escolas
			const schoolsIds = await this.getDescendantIds(institutionId);
			where.requesterId = { in: schoolsIds };
		} else if (institution.type === 'SCHOOL') {
			// Escola vê apenas seus pedidos
			where.requesterId = institutionId;
		}

		// Aplicar filtro de status
		if (options.status) {
			where.status = options.status;
		}

		// Aplicar filtro de busca
		if (options.search) {
			const searchLower = options.search.toLowerCase();
			where.OR = [
				{ requester: { name: { contains: searchLower } } },
				{ discipline: { name: { contains: searchLower } } },
				{ schoolClass: { name: { contains: searchLower } } }
			];
		}

		// Buscar total de registros
		const total = await prisma.request.count({ where });

		// Buscar pedidos
		const requests = await prisma.request.findMany({
			where,
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			},
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit
		});

		const result = {
			data: requests,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};

		// Cachear resultado
		await safeSetex(cacheKey, this.cacheTTL, JSON.stringify(result));

		return result;
	}

	/**
	 * Obter detalhes de um pedido
	 */
	async getRequest(requestId: string, approverId?: string) {
		const cacheKey = `${this.cachePrefix}detail:${requestId}${approverId ? `:${approverId}` : ''}`;

		const cachedData = await safeGet(cacheKey);
		if (cachedData) {
			return JSON.parse(cachedData);
		}

		const request = await prisma.request.findUnique({
			where: { id: requestId },
			include: {
				requester: {
					include: {
						parent: true
					}
				},
				discipline: true,
				schoolClass: true
			}
		});

		if (!request) {
			throw new Error('Pedido não encontrado.');
		}

		let availableStock = 0;
		if (approverId) {
			const stock = await prisma.stock.findUnique({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: approverId,
						disciplineId: request.disciplineId,
						classId: request.classId
					}
				}
			});
			availableStock = stock?.quantity || 0;
		}

		const result = {
			...request,
			availableStock
		};

		await safeSetex(cacheKey, this.cacheTTL, JSON.stringify(result));

		return result;
	}

	/**
	 * Aceitar um pedido (apenas ministério/províncias)
	 */
	/**
	 * Aceitar um pedido (apenas ministério/províncias)
	 */
	async acceptRequest(requestId: string, approverId: string, responsibleName: string = 'Sistema') {
		console.log('[DEBUG] acceptRequest called with:', { requestId, approverId, responsibleName });

		const request = await prisma.request.findUnique({
			where: { id: requestId },
			include: {
				requester: {
					include: {
						users: true
					}
				},
				discipline: true,
				schoolClass: true
			}
		});

		if (!request) {
			throw new Error('Pedido não encontrado.');
		}

		console.log('[DEBUG] Request found:', {
			id: request.id,
			status: request.status,
			quantity: request.quantity
		});

		// Verificar stock do aprovador
		const stock = await prisma.stock.findUnique({
			where: {
				institutionId_disciplineId_classId: {
					institutionId: approverId,
					disciplineId: request.disciplineId,
					classId: request.classId
				}
			}
		});

		console.log('[DEBUG] Stock found:', {
			stockExists: !!stock,
			quantity: stock?.quantity || 0,
			requestedQuantity: request.quantity
		});


		// Verificar disponibilidade
		if (!stock || stock.quantity < request.quantity) {
			console.log('[DEBUG] Insufficient stock - keeping request PENDING');
			// TRATAMENTO DE INDISPONIBILIDADE
			// Se não houver livros, o sistema deve:
			// 1. Manter o pedido pendente
			// 2. Enviar um feedback automático (via Alerta e Email)
			// 3. Registar o motivo da negação (neste caso, indisponibilidade)

			await prisma.alert.create({
				data: {
					type: AlertType.NO_STOCK,
					severity: AlertSeverity.HIGH,
					source: AlertSource.SYSTEM,
					message: `Tentativa de atendimento falhou: Stock insuficiente no Ministério. Solicitado: ${request.quantity}, Disponível: ${stock?.quantity || 0}`,
					requestId: requestId,
					stockId: stock?.id,
					resolved: false
				}
			});

			// Enviar email para instituição solicitante
			const requesterUsers = request.requester.users;
			for (const user of requesterUsers) {
				await sendStockUnavailableEmail(
					user.email,
					user.name,
					request.requester.name,
					request.discipline.name,
					request.schoolClass.name,
					request.quantity,
					stock?.quantity || 0
				);
			}

			// Não lança erro, mas retorna feedback informativo
			return {
				...request,
				_message: 'Stock insuficiente. O pedido foi mantido como PENDENTE e um alerta de indisponibilidade foi registrado. A instituição foi notificada por email.'
			};
		}

		// 1. Deduzir stock do Ministério
		console.log('[DEBUG] Deducting stock...');
		await prisma.stock.update({
			where: {
				institutionId_disciplineId_classId: {
					institutionId: approverId,
					disciplineId: request.disciplineId,
					classId: request.classId
				}
			},
			data: {
				quantity: { decrement: request.quantity }
			}
		});
		console.log('[DEBUG] Stock deducted successfully');

		// Registrar histórico de saída de stock
		await prisma.stockHistory.create({
			data: {
				stockId: stock.id,
				action: 'EXIT',
				quantity: request.quantity,
				origin: request.requester.name,
				responsible: responsibleName,
				description: `Saída para atendimento de pedido de ${request.requester.name}`,
				relatedId: requestId
			}
		});
		console.log('[DEBUG] Updating request status to ACCEPTED...');
		const updatedRequest = await prisma.request.update({
			where: { id: requestId },
			data: { status: 'ACCEPTED' },
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});
		console.log('[DEBUG] Request updated:', {
			id: updatedRequest.id,
			newStatus: updatedRequest.status
		});

		// Invalidar cache
		console.log('[DEBUG] Invalidating cache...');
		await this.invalidateRequestCache(requestId);
		await this.invalidateListCache();
		console.log('[DEBUG] Cache invalidated');

		// 3. Criar Lote de Envio (Lot)
		// ⚠️ APENAS O MINISTÉRIO CRIA LOTES - Essa é a única origem válida de lotes
		// Gerar código do lote
		const year = new Date().getFullYear();
		const count = await prisma.lot.count({
			where: { code: { startsWith: `LOT-${year}-` } }
		});
		const code = `LOT-${year}-${(count + 1).toString().padStart(3, '0')}`;

		// Criar lote SEM destinationId (destino é definido por movimento)
		const newLot = await prisma.lot.create({
			data: {
				code,
				disciplineId: request.disciplineId,
				classId: request.classId,
				quantity: request.quantity,
				originId: approverId,
				status: 'AVAILABLE',
				history: [
					{
						date: new Date().toISOString(),
						action: 'Lote Criado',
						description: `Gerado automaticamente a partir do pedido aceito de ${request.requester.name}`,
						type: 'system'
					}
				] as any
			}
		});

		// Criar LotLocation para rastrear o lote no Ministério inicialmente
		await prisma.lotLocation.create({
			data: {
				lotId: newLot.id,
				institutionId: approverId,
				quantity: request.quantity
			}
		});

		// 4. Enviar email de aprovação para instituição solicitante
		const requesterUsers = request.requester.users;
		for (const user of requesterUsers) {
			await sendRequestApprovedEmail(
				user.email,
				user.name,
				request.requester.name,
				request.discipline.name,
				request.schoolClass.name,
				request.quantity,
				code
			);
		}

		// Invalidar cache
		await this.invalidateRequestCache(requestId);
		await this.invalidateListCache();

		return {
			request: updatedRequest,
			lot: newLot
		};
	}

	/**
	 * Recusar um pedido com motivo
	 */
	async denyRequest(requestId: string, denialReason: string) {
		if (!denialReason || denialReason.trim().length === 0) {
			throw new Error('Motivo da recusa é obrigatório.');
		}

		const updatedRequest = await prisma.request.update({
			where: { id: requestId },
			data: {
				status: 'DENIED',
				denialReason
			},
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});

		// Invalidar cache
		await this.invalidateRequestCache(requestId);
		await this.invalidateListCache();

		return updatedRequest;
	}

	/**
	 * Completar um pedido
	 */
	async completeRequest(requestId: string) {
		const request = await prisma.request.findUnique({
			where: { id: requestId }
		});

		if (!request) {
			throw new Error('Pedido não encontrado.');
		}

		if (request.status !== 'ACCEPTED') {
			throw new Error('Apenas pedidos aceitos podem ser completados.');
		}

		const updatedRequest = await prisma.request.update({
			where: { id: requestId },
			data: { status: 'COMPLETED' },
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});

		// Invalidar cache
		await this.invalidateRequestCache(requestId);
		await this.invalidateListCache();

		return updatedRequest;
	}

	/**
	 * ⚠️ REGRA CRÍTICA: Pedidos NUNCA são apagados
	 * Este método lança erro se houver tentativa de deletar
	 */
	async deleteRequest(requestId: string): Promise<never> {
		throw new Error(
			'OPERAÇÃO PROIBIDA: Pedidos nunca podem ser apagados conforme regra de negócio. ' +
			'Se necessário, altere o status do pedido para DENIED com justificativa.'
		);
	}

	/**
	 * Obter IDs de instituições descendentes (filhas)
	 */
	private async getDescendantIds(institutionId: string): Promise<string[]> {
		const descendants = await prisma.institution.findMany({
			where: { parentId: institutionId },
			select: { id: true }
		});

		const ids = [institutionId, ...descendants.map(d => d.id)];

		// Recursivamente obter descendentes dos filhos
		for (const descendant of descendants) {
			const furtherDescendants = await this.getDescendantIds(descendant.id);
			ids.push(...furtherDescendants.filter(id => !ids.includes(id)));
		}

		return ids;
	}

	/**
	 * Invalidar cache de listagem
	 */
	private async invalidateListCache() {
		const pattern = `${this.cachePrefix}list:*`;
		const keys = await safeKeys(pattern);

		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}

	/**
	 * Invalidar cache de detalhe
	 */
	private async invalidateRequestCache(requestId: string) {
		const pattern = `${this.cachePrefix}detail:${requestId}`;
		await safeDel(pattern);
	}
}
