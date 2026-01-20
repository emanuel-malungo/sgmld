import { Request, Response } from 'express';
import { movementService } from '../../services/ministry/movement.service';
import {
	createMovementSchema,
	confirmReceiptSchema,
	updateMovementStatusSchema,
	listMovementsQuerySchema,
	createAlertSchema
} from '../../schema/ministry/movement.schema';

export class MovementController {
	/**
	 * Criar uma nova movimentação
	 * POST /api/ministry/movements
	 */
	async createMovement(req: Request, res: Response) {
		try {
			const validatedData = createMovementSchema.parse(req.body);

			const movement = await movementService.createMovement(validatedData);

			return res.status(201).json({
				success: true,
				message: 'Movimentação criada com sucesso',
				data: movement
			});
		} catch (error: any) {
			console.error('Erro ao criar movimentação:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar movimentação'
			});
		}
	}

	/**
	 * Listar movimentações com filtros e paginação
	 * GET /api/ministry/movements
	 */
	async listMovements(req: Request, res: Response) {
		try {
			const validatedQuery = listMovementsQuerySchema.parse(req.query);

			const result = await movementService.listMovements(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			console.error('Erro ao listar movimentações:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar movimentações'
			});
		}
	}

	/**
	 * Obter detalhes de uma movimentação específica
	 * GET /api/ministry/movements/:id
	 */
	async getMovementById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const movement = await movementService.getMovementById(id);

			return res.status(200).json({
				success: true,
				data: movement
			});
		} catch (error: any) {
			console.error('Erro ao buscar movimentação:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Movimentação não encontrada'
			});
		}
	}

	/**
	 * Confirmar recebimento (apenas pelo destino)
	 * POST /api/ministry/movements/:id/confirm
	 */
	async confirmReceipt(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const userId = req.user?.userId; // Do middleware de autenticação

			if (!userId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado'
				});
			}

			const validatedData = confirmReceiptSchema.parse(req.body);

			const movement = await movementService.confirmReceipt(
				id,
				userId,
				validatedData.arrivalDate
			);

			return res.status(200).json({
				success: true,
				message: 'Recebimento confirmado com sucesso',
				data: movement
			});
		} catch (error: any) {
			console.error('Erro ao confirmar recebimento:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao confirmar recebimento'
			});
		}
	}

	/**
	 * Atualizar status da movimentação
	 * PATCH /api/ministry/movements/:id/status
	 */
	async updateMovementStatus(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const { status, justification } = updateMovementStatusSchema.parse(req.body);

			const movement = await movementService.updateMovementStatus(id, status, justification);

			return res.status(200).json({
				success: true,
				message: 'Status da movimentação atualizado com sucesso',
				data: movement
			});
		} catch (error: any) {
			console.error('Erro ao atualizar status da movimentação:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao atualizar status da movimentação'
			});
		}
	}

	/**
	 * Criar alerta para uma movimentação
	 * POST /api/ministry/movements/:id/alerts
	 */
	async createAlert(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const { message } = createAlertSchema.parse(req.body);

			const alert = await movementService.createAlert(id, message);

			return res.status(201).json({
				success: true,
				message: 'Alerta criado com sucesso',
				data: alert
			});
		} catch (error: any) {
			console.error('Erro ao criar alerta:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar alerta'
			});
		}
	}

	/**
	 * Obter estatísticas das movimentações
	 * GET /api/ministry/movements/stats
	 */
	async getMovementStatistics(req: Request, res: Response) {
		try {
			const stats = await movementService.getMovementStatistics();

			return res.status(200).json({
				success: true,
				data: stats
			});
		} catch (error: any) {
			console.error('Erro ao obter estatísticas:', error);
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao obter estatísticas'
			});
		}
	}

	/**
	 * Verificar movimentações atrasadas
	 * POST /api/ministry/movements/check-delayed
	 */
	async checkDelayedMovements(req: Request, res: Response) {
		try {
			const count = await movementService.checkDelayedMovements();

			return res.status(200).json({
				success: true,
				message: `${count} movimentações atrasadas encontradas e atualizadas`,
				data: { count }
			});
		} catch (error: any) {
			console.error('Erro ao verificar movimentações atrasadas:', error);
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao verificar movimentações atrasadas'
			});
		}
	}
}

export const movementController = new MovementController();
