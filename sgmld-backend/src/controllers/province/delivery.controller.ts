import { Request, Response } from 'express';
import { ProvinceDeliveryService } from '../../services/province/delivery.service';

const listPending = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceDeliveryService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const movements = await service.listPending(institutionId);

        return res.status(200).json({
            status: 'success',
            data: movements
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar recebimentos pendentes.'
        });
    }
};

const listHistory = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceDeliveryService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const movements = await service.listHistory(institutionId);

        return res.status(200).json({
            status: 'success',
            data: movements
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar histórico de recebimentos.'
        });
    }
};

const confirm = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceDeliveryService();
        const institutionId = (req as any).user?.institutionId;
        const { id } = req.params;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const result = await service.confirmDelivery(id, institutionId);

        return res.status(200).json({
            status: 'success',
            message: result.message
        });

    } catch (error: any) {
        return res.status(400).json({
            status: 'error',
            message: error.message || 'Erro ao confirmar recebimento.'
        });
    }
};

export const provinceDeliveryController = {
    listPending,
    listHistory,
    confirm
};
