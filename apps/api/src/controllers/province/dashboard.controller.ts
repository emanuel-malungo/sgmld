import { Request, Response } from 'express';
import * as dashboardService from '../../services/province/dashboard.service';
import { TokenPayload } from '../../utils/jwt.utils';

export const getStats = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user as TokenPayload;
        if (!user || !user.institutionId) {
            return res.status(403).json({ message: 'Acesso negado' });
        }

        const stats = await dashboardService.getDashboardStats(user.institutionId);
        const chartData = await dashboardService.getDistributionChartData(user.institutionId);

        res.json({
            status: 'success',
            data: {
                stats,
                chart: chartData
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ message: 'Erro ao carregar dados do dashboard' });
    }
};
