import { Request, Response } from 'express';
import { MinistryDashboardService } from '../../services/ministry/dashboard.service';

const getStats = async (req: Request, res: Response) => {
    try {
        const service = new MinistryDashboardService();
        // Assuming auth middleware confirms user is ministry admin
        // const userId = (req as any).user?.userId;

        const data = await service.getDashboardStats();

        return res.status(200).json({
            status: 'success',
            data
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao buscar dados do dashboard.'
        });
    }
};

export const ministryDashboardController = {
    getStats
};
