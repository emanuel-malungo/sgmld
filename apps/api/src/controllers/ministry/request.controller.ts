import { Request, Response } from 'express';
import { RequestService } from '../../services/ministry/request.service';
import { createRequestSchema, updateRequestStatusSchema } from '../../schema/ministry/request.schema';

const requestService = new RequestService();

export class RequestController {
	/**
	 * POST /ministry/requests - Criar novo pedido
	 */
	async createRequest(req: Request, res: Response) {
		try {
			const validated = createRequestSchema.parse(req.body);

			const request = await requestService.createRequest({
				requesterId: validated.requesterId,
				disciplineId: validated.disciplineId,
				classId: validated.classId,
				quantity: validated.quantity
			});

			return res.status(201).json({
				success: true,
				data: request,
				message: 'Pedido criado com sucesso.'
			});
		} catch (error: any) {
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar pedido.'
			});
		}
	}

	/**
	 * GET /ministry/requests - Listar pedidos com filtros
	 */
	async listRequests(req: Request, res: Response) {
		try {
			const institutionId = req.user?.institutionId;
			if (!institutionId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado.'
				});
			}

			const page = parseInt(req.query.page as string) || 1;
			const limit = parseInt(req.query.limit as string) || 10;
			const status = req.query.status as string | undefined;
			const search = req.query.search as string | undefined;

			const result = await requestService.listRequests(institutionId, {
				page,
				limit,
				status: status as any,
				search
			});

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar pedidos.'
			});
		}
	}

	/**
	 * GET /ministry/requests/:id - Obter detalhes de um pedido
	 */
	async getRequest(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const institutionId = req.user?.institutionId;

			const request = await requestService.getRequest(id, institutionId);

			return res.status(200).json({
				success: true,
				data: request
			});
		} catch (error: any) {
			return res.status(404).json({
				success: false,
				message: error.message || 'Pedido não encontrado.'
			});
		}
	}

	/**
	 * PATCH /ministry/requests/:id/accept - Aceitar pedido
	 */
	async acceptRequest(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const approverId = req.user?.institutionId;
			const responsibleName = (req.user as any)?.name || 'Sistema';

			if (!approverId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado.'
				});
			}

			const result = await requestService.acceptRequest(id, approverId, responsibleName);

			return res.status(200).json({
				success: true,
				data: result,
				message: (result as any)._message || 'Pedido aprovado e lote de envio criado com sucesso.'
			});
		} catch (error: any) {
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao aprovar pedido.'
			});
		}
	}

	/**
	 * PATCH /ministry/requests/:id/deny - Recusar pedido
	 */
	async denyRequest(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const { denialReason } = req.body;

			if (!denialReason) {
				return res.status(400).json({
					success: false,
					message: 'Motivo da recusa é obrigatório.'
				});
			}

			const request = await requestService.denyRequest(id, denialReason);

			return res.status(200).json({
				success: true,
				data: request,
				message: 'Pedido recusado com sucesso.'
			});
		} catch (error: any) {
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao recusar pedido.'
			});
		}
	}

	/**
	 * PATCH /ministry/requests/:id/complete - Completar pedido
	 */
	async completeRequest(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const request = await requestService.completeRequest(id);

			return res.status(200).json({
				success: true,
				data: request,
				message: 'Pedido completado com sucesso.'
			});
		} catch (error: any) {
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao completar pedido.'
			});
		}
	}

	/**
	 * DELETE /ministry/requests/:id - Bloqueia exclusão (REGRA DE NEGÓCIO)
	 * ⚠️ PEDIDOS NUNCA SÃO APAGADOS
	 */
	async deleteRequest(req: Request, res: Response) {
		return res.status(403).json({
			success: false,
			message: 'OPERAÇÃO PROIBIDA: Pedidos nunca podem ser apagados conforme regra de negócio. ' +
				'Se necessário, altere o status do pedido para DENIED com justificativa.'
		});
	}
}
