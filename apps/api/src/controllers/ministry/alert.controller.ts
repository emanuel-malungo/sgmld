import { Request, Response } from 'express';
import { alertService } from '../../services/ministry/alert.service';
import {
	createAlertSchema,
	resolveAlertSchema,
	listAlertsQuerySchema,
} from '../../schema/ministry/alert.schema';

export class AlertController {
	/**
	 * Criar novo alerta manual
	 * POST /api/ministry/alerts
	 */
	async createAlert(req: Request, res: Response) {
		try {
			const validatedData = createAlertSchema.parse(req.body);

			const alert = await alertService.createManualAlert(validatedData);

			return res.status(201).json({
				success: true,
				message: 'Alerta registrado com sucesso',
				data: alert,
			});
		} catch (error: any) {
			console.error('Erro ao criar alerta:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar alerta',
			});
		}
	}

	/**
	 * Listar alertas
	 * GET /api/ministry/alerts
	 */
	async listAlerts(req: Request, res: Response) {
		try {
			const validatedQuery = listAlertsQuerySchema.parse(req.query);

			const result = await alertService.listAlerts(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination,
			});
		} catch (error: any) {
			console.error('Erro ao listar alertas:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar alertas',
			});
		}
	}

	/**
	 * Obter alerta por ID
	 * GET /api/ministry/alerts/:id
	 */
	async getAlertById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const alert = await alertService.getAlertById(id);

			return res.status(200).json({
				success: true,
				data: alert,
			});
		} catch (error: any) {
			console.error('Erro ao buscar alerta:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Alerta não encontrado',
			});
		}
	}

	/**
	 * Marcar alerta como resolvido
	 * PATCH /api/ministry/alerts/:id/resolve
	 */
	async resolveAlert(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const validatedData = resolveAlertSchema.parse(req.body);

			const alert = await alertService.resolveAlert(id, validatedData);

			return res.status(200).json({
				success: true,
				message: 'Alerta marcado como resolvido',
				data: alert,
			});
		} catch (error: any) {
			console.error('Erro ao resolver alerta:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao resolver alerta',
			});
		}
	}

	/**
	 * Obter estatísticas de alertas
	 * GET /api/ministry/alerts/statistics
	 */
	async getStatistics(req: Request, res: Response) {
		try {
			const statistics = await alertService.getStatistics();

			return res.status(200).json({
				success: true,
				data: statistics,
			});
		} catch (error: any) {
			console.error('Erro ao obter estatísticas:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao obter estatísticas',
			});
		}
	}

	/**
	 * Obter alertas não resolvidos de alta prioridade
	 * GET /api/ministry/alerts/high-priority
	 */
	async getHighPriorityAlerts(req: Request, res: Response) {
		try {
			const alerts = await alertService.getUnresolvedHighPriorityAlerts();

			return res.status(200).json({
				success: true,
				data: alerts,
			});
		} catch (error: any) {
			console.error('Erro ao buscar alertas de alta prioridade:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao buscar alertas de alta prioridade',
			});
		}
	}
}

export const alertController = new AlertController();
