import { Request, Response } from 'express';
import { municipalityStockService } from '../../services/municipality/stock.service';

export class MunicipalityStockController {
	/**
	 * Get stock inventory
	 * GET /api/municipality/stock
	 */
	async getStock(req: Request, res: Response) {
		try {
			const institutionId = (req as any).user?.institutionId;

			if (!institutionId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado'
				});
			}

			const stock = await municipalityStockService.getStock(institutionId);

			return res.status(200).json({
				success: true,
				data: stock
			});
		} catch (error: any) {
			console.error('Erro ao buscar stock:', error);
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao buscar stock'
			});
		}
	}

	/**
	 * Get stock history
	 * GET /api/municipality/stock/history
	 */
	async getStockHistory(req: Request, res: Response) {
		try {
			const institutionId = (req as any).user?.institutionId;
			const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

			if (!institutionId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado'
				});
			}

			const history = await municipalityStockService.getStockHistory(institutionId, limit);

			return res.status(200).json({
				success: true,
				data: history
			});
		} catch (error: any) {
			console.error('Erro ao buscar histórico:', error);
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao buscar histórico'
			});
		}
	}

	/**
	 * Get received lots
	 * GET /api/municipality/stock/received-lots
	 */
	async getReceivedLots(req: Request, res: Response) {
		try {
			const institutionId = (req as any).user?.institutionId;

			if (!institutionId) {
				return res.status(401).json({
					success: false,
					message: 'Usuário não autenticado'
				});
			}

			const lots = await municipalityStockService.getReceivedLots(institutionId);

			return res.status(200).json({
				success: true,
				data: lots
			});
		} catch (error: any) {
			console.error('Erro ao buscar lotes recebidos:', error);
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao buscar lotes recebidos'
			});
		}
	}
}

export const municipalityStockController = new MunicipalityStockController();
