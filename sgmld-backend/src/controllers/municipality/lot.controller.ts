import { Request, Response } from 'express';
import { MunicipalityLotService } from '../../services/municipality/lot.service';

const list = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityLotService();
		const institutionId = (req as any).user?.institutionId;
		const { type } = req.query; // received | sent

		if (!institutionId) return res.status(401).json({ message: 'Auth required' });

		const lots = await service.listLots(institutionId, type as any || 'received');

		return res.status(200).json({ status: 'success', data: lots });
	} catch (error: any) {
		return res.status(500).json({ status: 'error', message: error.message });
	}
};

const sendToSchool = async (req: Request, res: Response) => {
	try {
		const service = new MunicipalityLotService();
		const municipalityId = (req as any).user?.institutionId;
		const { lotId, schoolId, quantity, departureDate, expectedArrival, driverName, vehicleModel, vehiclePlate } = req.body;

		if (!municipalityId) return res.status(401).json({ message: 'Auth required' });

		const result = await service.sendToSchool({
			lotId,
			municipalityId,
			schoolId,
			quantity: Number(quantity),
			departureDate: new Date(departureDate),
			expectedArrival: new Date(expectedArrival),
			driverName,
			vehicleModel,
			vehiclePlate
		});

		return res.status(200).json({ status: 'success', data: result });
	} catch (error: any) {
		return res.status(400).json({ status: 'error', message: error.message });
	}
};

export const municipalityLotController = {
	list,
	sendToSchool
};
