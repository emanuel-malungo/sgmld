import { Request, Response } from 'express';
import { ProvinceTrackingService } from '../../services/province/tracking.service';

const list = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceTrackingService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const tracks = await service.listTracking(institutionId);

        return res.status(200).json({
            status: 'success',
            data: tracks
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar rastreamento.'
        });
    }
};

export const provinceTrackingController = {
    list
};
