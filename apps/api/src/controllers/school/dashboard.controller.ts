import { Request, Response } from 'express';
import * as dashboardService from '../../services/school/dashboard.service';
import { TokenPayload } from '../../utils/jwt.utils';

export const getStats = async (req: Request, res: Response) => {
	try {
		// O middleware de auth já garante que temos o user no request
		const user = (req as any).user as TokenPayload;

		// Verificar se o usuário tem uma instituição associada
		if (!user || !user.institutionId) {
			return res.status(403).json({ message: 'Acesso negado: Usuário sem instituição.' });
		}

		// Buscar dados em paralelo para melhor performance
		const [stats, chart, activities] = await Promise.all([
			dashboardService.getDashboardStats(user.institutionId),
			dashboardService.getMonthlyChartData(user.institutionId),
			dashboardService.getRecentActivity(user.institutionId)
		]);

		res.json({
			status: 'success',
			data: {
				stats,
				chart,
				activities
			}
		});
	} catch (error) {
		console.error('School Dashboard error:', error);
		res.status(500).json({ message: 'Erro ao carregar dados do dashboard' });
	}
};
