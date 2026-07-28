import { Request, Response } from 'express';
import { ProvinceStockService } from '../../services/province/stock.service';

const list = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceStockService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const stock = await service.listStock(institutionId);

        return res.status(200).json({
            status: 'success',
            data: stock
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar stock.'
        });
    }
};

const getHistory = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceStockService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const history = await service.getStockHistory(institutionId);

        return res.status(200).json({
            status: 'success',
            data: history
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao obter histórico.'
        });
    }
};

const getReceivedLots = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceStockService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const lots = await service.getReceivedLots(institutionId);

        return res.status(200).json({
            status: 'success',
            data: lots
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao obter lotes recebidos.'
        });
    }
};

export const provinceStockController = {
    list,
    getHistory,
    getReceivedLots
};
