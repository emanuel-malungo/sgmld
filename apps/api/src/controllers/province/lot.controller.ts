import { Request, Response } from 'express';
import { ProvinceLotService } from '../../services/province/lot.service';

const listReceived = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceLotService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const lots = await service.listReceived(institutionId);

        return res.status(200).json({
            status: 'success',
            data: lots
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar lotes recebidos.'
        });
    }
};

const listSent = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceLotService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const lots = await service.listSent(institutionId);

        return res.status(200).json({
            status: 'success',
            data: lots
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar lotes enviados.'
        });
    }
};

const list = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceLotService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = (req.query.search as string) || '';

        const result = await service.list(institutionId, { page, limit, search });

        return res.status(200).json({
            status: 'success',
            data: result.data,
            pagination: result.pagination
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar lotes.'
        });
    }
};

const sendToMunicipality = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceLotService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const { 
            lotId, 
            municipalityId, 
            quantity,
            departureDate,
            expectedArrival,
            driverName,
            vehicleModel,
            vehiclePlate
        } = req.body;

        if (!lotId || !municipalityId || !quantity || !departureDate || !expectedArrival) {
            return res.status(400).json({ status: 'error', message: 'Dados incompletos.' });
        }

        await service.sendToMunicipality(
            institutionId, 
            lotId, 
            municipalityId, 
            quantity,
            new Date(departureDate),
            new Date(expectedArrival),
            driverName,
            vehicleModel,
            vehiclePlate
        );

        return res.status(200).json({
            status: 'success',
            message: 'Lote enviado para o município com sucesso.'
        });
    } catch (error: any) {
        return res.status(400).json({
            status: 'error',
            message: error.message || 'Erro ao enviar lote para o município.'
        });
    }
};

export const provinceLotController = {
    list,
    listReceived,
    listSent,
    sendToMunicipality
};
