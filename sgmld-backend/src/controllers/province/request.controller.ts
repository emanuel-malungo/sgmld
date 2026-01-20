import { Request, Response } from 'express';
import { ProvinceRequestService } from '../../services/province/request.service';

const list = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceRequestService();
        // req.user from authMiddleware
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const requests = await service.listRequests(institutionId);

        return res.status(200).json({
            status: 'success',
            data: requests
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar pedidos.'
        });
    }
};

const updateStatus = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceRequestService();
        const institutionId = (req as any).user?.institutionId;
        const { id } = req.params;
        const { action, denialReason, departureDate, expectedArrival, driverName, vehicleModel, vehiclePlate, justification } = req.body; // action: APPROVE, DENY, ESCALATE

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        if (!['APPROVE', 'DENY', 'ESCALATE'].includes(action)) {
            return res.status(400).json({ status: 'error', message: 'Ação inválida.' });
        }

        const result = await service.processRequest(id, institutionId, {
            action,
            denialReason,
            departureDate,
            expectedArrival,
            driverName,
            vehicleModel,
            vehiclePlate,
            justification
        });

        if (result) {
            return res.status(200).json({
                status: 'success',
                message: result.message
            });
        }
        return res.status(200).json({ status: 'success', message: 'Processado.' });

    } catch (error: any) {
        return res.status(400).json({
            status: 'error',
            message: error.message || 'Erro ao processar pedido.'
        });
    }
};

const create = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceRequestService();
        const institutionId = (req as any).user?.institutionId;
        const { disciplineId, classId, quantity } = req.body;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        if (!disciplineId || !classId || !quantity) {
            return res.status(400).json({ status: 'error', message: 'Dados incompletos.' });
        }

        const newRequest = await service.createRequest(institutionId, { disciplineId, classId, quantity: Number(quantity) });

        return res.status(201).json({
            status: 'success',
            message: 'Pedido criado com sucesso.',
            data: newRequest
        });
    } catch (error: any) {
        return res.status(400).json({
            status: 'error',
            message: error.message || 'Erro ao criar pedido.'
        });
    }
};

export const provinceRequestController = {
    list,
    updateStatus,
    create
};
