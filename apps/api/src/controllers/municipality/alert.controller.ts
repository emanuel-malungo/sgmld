import { Request, Response } from 'express';
import { MunicipalityAlertService } from '../../services/municipality/alert.service';

const list = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityAlertService();
		const institutionId = (req as any).user?.institutionId;

		if (!institutionId) {
			return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
		}

		const alerts = await service.listAlerts(institutionId);

		return res.status(200).json({
			status: 'success',
			data: alerts
		});
	} catch (error: any) {
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao listar alertas.'
		});
	}
};

const resolve = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityAlertService();
		const { id } = req.params;
		const userName = (req as any).user?.name || 'User';

		await service.resolveAlert(id, userName);

		return res.status(200).json({
			status: 'success',
			message: 'Alerta resolvido com sucesso.'
		});
	} catch (error: any) {
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao resolver alerta.'
		});
	}
};

export const municipalityAlertController = {
	list,
	resolve
};
