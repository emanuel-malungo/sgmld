import { Request, Response } from 'express';
import { SchoolStockService } from '../../services/school/stock.service';

const service = new SchoolStockService();

/**
 * List stock for the authenticated school
 */
const listStock = async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.userId;

		if (!userId) {
			return res.status(401).json({ status: 'error', message: 'Usuário não autenticado.' });
		}

		// Get user's school institution
		const user = await (await import('../../utils/prisma.utils')).prisma.user.findUnique({
			where: { id: userId },
			include: { institution: true }
		});

		if (!user || user.institution.type !== 'SCHOOL') {
			return res.status(403).json({
				status: 'error',
				message: 'Acesso negado. Apenas usuários de escolas podem acessar este recurso.'
			});
		}

		const schoolId = user.institutionId;
		const search = req.query.search as string | undefined;

		const stocks = await service.listStock(schoolId, { search });

		return res.status(200).json({
			status: 'success',
			data: stocks
		});
	} catch (error: any) {
		console.error('Error in listStock:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao listar stock.'
		});
	}
};

/**
 * Get stock summary for the authenticated school
 */
const getStockSummary = async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.userId;

		if (!userId) {
			return res.status(401).json({ status: 'error', message: 'Usuário não autenticado.' });
		}

		// Get user's school institution
		const user = await (await import('../../utils/prisma.utils')).prisma.user.findUnique({
			where: { id: userId },
			include: { institution: true }
		});

		if (!user || user.institution.type !== 'SCHOOL') {
			return res.status(403).json({
				status: 'error',
				message: 'Acesso negado. Apenas usuários de escolas podem acessar este recurso.'
			});
		}

		const schoolId = user.institutionId;
		const summary = await service.getStockSummary(schoolId);

		return res.status(200).json({
			status: 'success',
			data: summary
		});
	} catch (error: any) {
		console.error('Error in getStockSummary:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao buscar resumo do stock.'
		});
	}
};

export const schoolStockController = {
	listStock,
	getStockSummary
};
