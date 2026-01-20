import { Request, Response } from 'express';
import { MunicipalityDashboardService } from '../../services/municipality/dashboard.service';

const getDashboardStats = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityDashboardService();
		const institutionId = (req as any).user?.institutionId;

		if (!institutionId) {
			return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
		}

		const data = await service.getStats(institutionId);

		return res.status(200).json({
			status: 'success',
			data
		});
	} catch (error: any) {
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao carregar dashboard.'
		});
	}
};

export const municipalityDashboardController = {
	getDashboardStats
};
