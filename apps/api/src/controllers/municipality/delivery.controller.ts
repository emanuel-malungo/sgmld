import { Request, Response } from 'express';
import { MunicipalityDeliveryService } from '../../services/municipality/delivery.service';

const list = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityDeliveryService();
		const institutionId = (req as any).user?.institutionId;
		const { status } = req.query; // pending or history

		if (!institutionId) return res.status(401).json({ message: 'Auth required' });

		const deliveries = await service.listDeliveries(institutionId, status as any);

		return res.status(200).json({ status: 'success', data: deliveries });
	} catch (error: any) {
		return res.status(500).json({ status: 'error', message: error.message });
	}
};

const confirm = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityDeliveryService();
		const institutionId = (req as any).user?.institutionId;
		const { id } = req.params;

		if (!institutionId) return res.status(401).json({ message: 'Auth required' });

		const result = await service.confirmDelivery(id, institutionId);

		return res.status(200).json({ status: 'success', message: result.message });
	} catch (error: any) {
		return res.status(500).json({ status: 'error', message: error.message });
	}
};

export const municipalityDeliveryController = {
	list,
	confirm
};
