import { Request, Response } from 'express';
import { stockService } from '../../services/ministry/stock.service';
import {
	listStockQuerySchema,
	getStockByInstitutionSchema,
	listStockHistoryQuerySchema,
	manualStockAdjustmentSchema
} from '../../schema/ministry/stock.schema';

export class StockController {
	/**
	 * Listar stocks com filtros e paginação
	 * GET /api/ministry/stocks
	 */
	async listStocks(req: Request, res: Response) {
		try {
			const validatedQuery = listStockQuerySchema.parse(req.query);

			const result = await stockService.listStocks(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			console.error('Erro ao listar stocks:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar stocks'
			});
		}
	}

	/**
	 * Obter stock de uma instituição específica
	 * GET /api/ministry/stocks/institution/:institutionId
	 */
	async getStockByInstitution(req: Request, res: Response) {
		try {
			const { institutionId } = req.params;
			getStockByInstitutionSchema.parse({ institutionId });

			const result = await stockService.getStockByInstitution(institutionId);

			return res.status(200).json({
				success: true,
				data: result
			});
		} catch (error: any) {
			console.error('Erro ao buscar stock da instituição:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Erro ao buscar stock da instituição'
			});
		}
	}

	/**
	 * Obter detalhes de um stock específico
	 * GET /api/ministry/stocks/:id
	 */
	async getStockById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const stock = await stockService.getStockById(id);

			return res.status(200).json({
				success: true,
				data: stock
			});
		} catch (error: any) {
			console.error('Erro ao buscar stock:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Stock não encontrado'
			});
		}
	}

	/**
	 * Ajuste manual de stock (apenas Ministério)
	 * POST /api/ministry/stocks/adjust
	 */
	async manualStockAdjustment(req: Request, res: Response) {
		try {
			const userId = (req as any).user?.userId;

			if (!userId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado'
				});
			}

			const validatedData = manualStockAdjustmentSchema.parse(req.body);

			const stock = await stockService.manualStockAdjustment(validatedData, userId);

			return res.status(200).json({
				success: true,
				message: 'Ajuste de stock realizado com sucesso',
				data: stock
			});
		} catch (error: any) {
			console.error('Erro ao ajustar stock:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao ajustar stock'
			});
		}
	}

	/**
	 * Listar histórico de movimentações
	 * GET /api/ministry/stocks/history
	 */
	async listStockHistory(req: Request, res: Response) {
		try {
			const validatedQuery = listStockHistoryQuerySchema.parse(req.query);

			const result = await stockService.listStockHistory(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			console.error('Erro ao listar histórico:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar histórico'
			});
		}
	}

	/**
	 * Obter estatísticas do stock
	 * GET /api/ministry/stocks/stats
	 */
	async getStockStatistics(req: Request, res: Response) {
		try {
			const stats = await stockService.getStockStatistics();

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
	 * Verificar disponibilidade de stock
	 * POST /api/ministry/stocks/check-availability
	 */
	async checkStockAvailability(req: Request, res: Response) {
		try {
			const { institutionId, disciplineId, classId, quantity } = req.body;

			if (!institutionId || !disciplineId || !classId || !quantity) {
				return res.status(400).json({
					success: false,
					message: 'Todos os campos são obrigatórios'
				});
			}

			const result = await stockService.checkStockAvailability(
				institutionId,
				disciplineId,
				classId,
				quantity
			);

			return res.status(200).json({
				success: true,
				data: result
			});
		} catch (error: any) {
			console.error('Erro ao verificar disponibilidade:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao verificar disponibilidade'
			});
		}
	}
}

export const stockController = new StockController();
