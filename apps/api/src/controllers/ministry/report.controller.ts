import { Request, Response } from 'express';
import { ministryReportService } from '../../services/ministry/report.service';

class MinistryReportController {
	async getOperationalMetrics(req: Request, res: Response) {
		try {
			const data = await ministryReportService.getOperationalMetrics();
			return res.status(200).json({
				status: 'success',
				data
			});
		} catch (error: any) {
			return res.status(500).json({
				status: 'error',
				message: error.message || 'Erro ao buscar métricas operacionais.'
			});
		}
	}

	async getRecentMovements(req: Request, res: Response) {
		try {
			const limit = parseInt(req.query.limit as string) || 10;
			const data = await ministryReportService.getRecentMovements(limit);
			return res.status(200).json({
				status: 'success',
				data
			});
		} catch (error: any) {
			return res.status(500).json({
				status: 'error',
				message: error.message || 'Erro ao buscar movimentações recentes.'
			});
		}
	}

	async getRegionalDistribution(req: Request, res: Response) {
		try {
			const data = await ministryReportService.getRegionalDistribution();
			return res.status(200).json({
				status: 'success',
				data
			});
		} catch (error: any) {
			return res.status(500).json({
				status: 'error',
				message: error.message || 'Erro ao buscar distribuição regional.'
			});
		}
	}

	async getDeficitByRegion(req: Request, res: Response) {
		try {
			const data = await ministryReportService.getDeficitByRegion();
			return res.status(200).json({
				status: 'success',
				data
			});
		} catch (error: any) {
			return res.status(500).json({
				status: 'error',
				message: error.message || 'Erro ao buscar déficit por região.'
			});
		}
	}

	async getLogisticsMetrics(req: Request, res: Response) {
		try {
			const data = await ministryReportService.getLogisticsMetrics();
			return res.status(200).json({
				status: 'success',
				data
			});
		} catch (error: any) {
			return res.status(500).json({
				status: 'error',
				message: error.message || 'Erro ao buscar métricas logísticas.'
			});
		}
	}
}

export const ministryReportController = new MinistryReportController();
