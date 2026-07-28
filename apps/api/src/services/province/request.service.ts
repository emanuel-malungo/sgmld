import { prisma } from '../../utils/prisma.utils';
import { AlertType, AlertSeverity, AlertSource } from '@prisma/client';
import { sendStockUnavailableEmail, sendRequestApprovedEmail, sendRequestEscalatedEmail, sendNewShipmentEmail } from '../../utils/email.utils';
import { lotLocationService } from '../lotLocation.service';

export interface ProcessRequestInput {
	action: 'APPROVE' | 'DENY' | 'ESCALATE';
	denialReason?: string;
	departureDate?: string;
	expectedArrival?: string;
	driverName?: string;
	vehicleModel?: string;
	vehiclePlate?: string;
	justification?: string;
}

export class ProvinceRequestService {

	async listRequests(institutionId: string) {
		// 1. Meus Pedidos (Província -> Ministério)
		const myRequests = await prisma.request.findMany({
			where: { requesterId: institutionId },
			include: {
				discipline: { select: { id: true, name: true } },
				schoolClass: { select: { id: true, name: true } }
			},
			orderBy: { createdAt: 'desc' }
		});

		const myResults = myRequests.map(req => ({
			id: req.id,
			municipality: 'Ministério da Educação', // Destino
			date: req.createdAt.toLocaleDateString('pt-BR'),
			items: `${req.quantity}x ${req.discipline.name} ${req.schoolClass.name}`,
			status: req.status.toLowerCase(),
			availability: '-',
			origin: 'outgoing',
			rawDate: req.createdAt
		}));

		// 2. Pedidos dos Municípios (Município -> Província)
		const children = await prisma.institution.findMany({
			where: { parentId: institutionId },
			select: { id: true }
		});

		const childrenIds = children.map(c => c.id);

		if (childrenIds.length === 0) {
			return myResults;
		}

		const munRequests = await prisma.request.findMany({
			where: {
				requesterId: { in: childrenIds }
			},
			include: {
				requester: { select: { id: true, name: true } },
				discipline: { select: { id: true, name: true } },
				schoolClass: { select: { id: true, name: true } }
			},
			orderBy: { createdAt: 'desc' }
		});

		const munResults = [];

		for (const req of munRequests) {
			// Primeiro verificar lotes disponíveis na província
			const availableLots = await lotLocationService.findAvailableLots(
				institutionId,
				req.disciplineId,
				req.classId
			);
			const totalFromLots = availableLots.reduce((sum, loc) => sum + loc.quantity, 0);

			const stock = await prisma.stock.findUnique({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: institutionId,
						disciplineId: req.disciplineId,
						classId: req.classId
					}
				}
			});

			const totalAvailable = totalFromLots + (stock?.quantity || 0);

			let availability = 'unavailable';
			if (totalAvailable >= req.quantity) {
				availability = 'available';
			} else if (totalAvailable > 0) {
				availability = 'low';
			}

			munResults.push({
				id: req.id,
				municipality: req.requester.name,
				date: req.createdAt.toLocaleDateString('pt-BR'),
				items: `${req.quantity}x ${req.discipline.name} ${req.schoolClass.name}`,
				status: req.status.toLowerCase(),
				availability: availability,
				availableFromLots: totalFromLots,
				availableFromStock: stock?.quantity || 0,
				rawDate: req.createdAt,
				origin: 'incoming'
			});
		}

		return [...myResults, ...munResults].sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());
	}

	async processRequest(requestId: string, institutionId: string, input: ProcessRequestInput) {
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

		// Verify request belongs to a direct child
		const requestingInstitution = await prisma.institution.findUnique({
			where: { id: request.requesterId }
		});

		if (requestingInstitution?.parentId !== institutionId) {
			throw new Error('Você não tem permissão para gerenciar este pedido.');
		}

		if (request.status !== 'PENDING') {
			throw new Error('Este pedido já foi processado.');
		}

		// Get province info for emails
		const province = await prisma.institution.findUnique({
			where: { id: institutionId },
			include: { users: true, parent: true }
		});

		if (input.action === 'APPROVE') {
			// ⚠️ REGRA CRÍTICA: NÃO CRIAR NOVOS LOTES!
			// Buscar lotes existentes que a província tem disponível para esta disciplina/classe
			const availableLots = await lotLocationService.findAvailableLots(
				institutionId,
				request.disciplineId,
				request.classId
			);

			// Calcular total disponível
			const totalAvailable = availableLots.reduce((sum, loc) => sum + loc.quantity, 0);

			if (totalAvailable < request.quantity) {
				// TRATAMENTO DE INDISPONIBILIDADE - REGRA DE NEGÓCIO
				// 1. Manter o pedido pendente (não alteramos o status)
				// 2. Criar alerta de indisponibilidade
				// 3. Enviar feedback automático via email

				await prisma.alert.create({
					data: {
						type: AlertType.NO_STOCK,
						severity: AlertSeverity.HIGH,
						source: AlertSource.SYSTEM,
						message: `Lotes insuficientes na Província para atender pedido do Município. Solicitado: ${request.quantity}, Disponível em lotes: ${totalAvailable}. Pedido mantido como PENDENTE.`,
						requestId: requestId,
						resolved: false
					}
				});

				// Enviar email para município solicitante
				const municipalityUsers = request.requester.users;
				for (const user of municipalityUsers) {
					await sendStockUnavailableEmail(
						user.email,
						user.name,
						request.requester.name,
						request.discipline.name,
						request.schoolClass.name,
						request.quantity,
						totalAvailable
					);
				}

				return {
					message: 'Lotes insuficientes. Pedido mantido como PENDENTE. Considere escalonar para o Ministério.',
					stockInsufficient: true,
					quantityAvailable: totalAvailable,
					quantityRequested: request.quantity
				};
			}

			// ⚠️ NOVA LÓGICA: Criar MOVIMENTAÇÕES de LOTES EXISTENTES
			// Alocar quantidade necessária a partir dos lotes disponíveis
			let remainingQuantity = request.quantity;
			const movementsCreated: { movementCode: string; lotCode: string; quantity: number }[] = [];

			await prisma.$transaction(async (tx) => {
				for (const lotLocation of availableLots) {
					if (remainingQuantity <= 0) break;

					const quantityFromThisLot = Math.min(lotLocation.quantity, remainingQuantity);

					// Gerar código do movimento
					const movementCode = `TRK-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

					// Criar movimento com quantidade do lote existente
					await tx.movement.create({
						data: {
							code: movementCode,
							status: 'IN_TRANSIT',
							departureDate: input.departureDate ? new Date(input.departureDate) : new Date(),
							expectedArrival: input.expectedArrival ? new Date(input.expectedArrival) : new Date(new Date().setDate(new Date().getDate() + 7)),
							originId: institutionId,
							destinationId: request.requesterId,
							lotId: lotLocation.lotId,
							quantity: quantityFromThisLot,
							driverName: input.driverName || undefined,
							vehicleModel: input.vehicleModel || undefined,
							vehiclePlate: input.vehiclePlate || undefined,
							justification: input.justification || `Atendimento de pedido municipal - Lote ${lotLocation.lot.code}`
						}
					});

					// Decrementar quantidade no LotLocation da origem
					await tx.lotLocation.update({
						where: { id: lotLocation.id },
						data: { quantity: { decrement: quantityFromThisLot } }
					});

					// Atualizar histórico do lote
					const lot = await tx.lot.findUnique({ where: { id: lotLocation.lotId } });
					if (lot) {
						const history = (lot.history as any) || [];
						history.push({
							date: new Date().toISOString(),
							action: 'Movimentação para Município',
							description: `${quantityFromThisLot} unidades enviadas para ${request.requester.name}`,
							type: 'transport'
						});

						await tx.lot.update({
							where: { id: lotLocation.lotId },
							data: {
								status: 'PENDING',
								history: history as any
							}
						});
					}

					movementsCreated.push({
						movementCode,
						lotCode: lotLocation.lot.code,
						quantity: quantityFromThisLot
					});

					remainingQuantity -= quantityFromThisLot;
				}

				// Atualizar Request
				await tx.request.update({
					where: { id: requestId },
					data: { status: 'ACCEPTED' }
				});
			});

			// Enviar email de aprovação e de novo envio para o município
			const municipalityUsers = request.requester.users;
			const lotsInfo = movementsCreated.map(m => `${m.lotCode} (${m.quantity} un.)`).join(', ');

			for (const user of municipalityUsers) {
				// 1. Email de Aprovação (Estado)
				await sendRequestApprovedEmail(
					user.email,
					user.name,
					request.requester.name,
					request.discipline.name,
					request.schoolClass.name,
					request.quantity,
					lotsInfo
				);

				// 2. Emails de Novo Envio (Logística) - para cada movimento criado
				for (const move of movementsCreated) {
					await sendNewShipmentEmail(
						user.email,
						user.name,
						move.movementCode,
						province?.name || 'Província',
						request.requester.name,
						request.discipline.name,
						request.schoolClass.name,
						move.quantity,
						input.expectedArrival ? new Date(input.expectedArrival).toLocaleDateString('pt-BR') : new Date(new Date().setDate(new Date().getDate() + 7)).toLocaleDateString('pt-BR')
					);
				}
			}

			return {
				message: 'Pedido aceito e movimentações criadas a partir de lotes existentes.',
				movements: movementsCreated
			};

		} else if (input.action === 'DENY') {
			if (!input.denialReason) {
				throw new Error('Motivo da recusa é obrigatório.');
			}

			await prisma.request.update({
				where: { id: requestId },
				data: {
					status: 'DENIED',
					denialReason: input.denialReason
				}
			});

			return { message: 'Pedido recusado.' };

		} else if (input.action === 'ESCALATE') {
			// 1. Atualizar status do pedido original para ESCALATED
			await prisma.request.update({
				where: { id: requestId },
				data: { status: 'ESCALATED' }
			});

			// 2. Criar novo pedido para o Ministério
			const existingRequest = await prisma.request.findFirst({
				where: {
					requesterId: institutionId,
					disciplineId: request.disciplineId,
					classId: request.classId,
					status: 'PENDING'
				}
			});

			if (!existingRequest) {
				await prisma.request.create({
					data: {
						requesterId: institutionId,
						disciplineId: request.disciplineId,
						classId: request.classId,
						quantity: request.quantity,
						status: 'PENDING'
					}
				});
			}

			// 3. Enviar email de escalonamento para município e ministério
			const municipalityUsers = request.requester.users;
			for (const user of municipalityUsers) {
				await sendRequestEscalatedEmail(
					user.email,
					user.name,
					request.requester.name,
					request.discipline.name,
					request.schoolClass.name,
					request.quantity,
					'Ministério da Educação'
				);
			}

			// Notificar usuários do Ministério
			if (province?.parent) {
				const ministryUsers = await prisma.user.findMany({
					where: { institutionId: province.parent.id }
				});
				for (const user of ministryUsers) {
					await sendRequestEscalatedEmail(
						user.email,
						user.name,
						province.name,
						request.discipline.name,
						request.schoolClass.name,
						request.quantity,
						'Ministério da Educação (Novo pedido recebido)'
					);
				}
			}

			return { message: 'Pedido escalonado para o Ministério com sucesso.' };
		}
	}

	async createRequest(provinceId: string, data: { disciplineId: string, classId: string, quantity: number }) {
		// Validar se já existe um pedido pendente igual
		const existingRequest = await prisma.request.findFirst({
			where: {
				requesterId: provinceId,
				disciplineId: data.disciplineId,
				classId: data.classId,
				status: 'PENDING'
			}
		});

		if (existingRequest) {
			throw new Error('Já existe um pedido pendente para este material.');
		}

		// Criar o pedido
		const newRequest = await prisma.request.create({
			data: {
				requesterId: provinceId,
				disciplineId: data.disciplineId,
				classId: data.classId,
				quantity: data.quantity,
				status: 'PENDING'
			},
			include: {
				discipline: true,
				schoolClass: true,
				requester: true
			}
		});

		// Criar alerta para o Ministério (Parent da Província)
		const province = await prisma.institution.findUnique({
			where: { id: provinceId },
			select: { name: true, parentId: true }
		});

		if (province?.parentId) {
			await prisma.alert.create({
				data: {
					type: AlertType.OTHER,
					severity: AlertSeverity.MEDIUM,
					source: AlertSource.SYSTEM,
					message: `Novo pedido de material recebido da Província ${province.name}: ${data.quantity}x ${newRequest.discipline.name} ${newRequest.schoolClass.name}.`,
					requestId: newRequest.id,
					location: province.name
				}
			});
		}

		return newRequest;
	}
}
