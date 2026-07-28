import { Request, Response } from 'express';
import { SchoolTrackingService } from '../../services/school/tracking.service';

const service = new SchoolTrackingService();

/**
 * List movements/tracking for the authenticated school
 */
const listMovements = async (req: Request, res: Response) => {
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
		const movements = await service.listMovements(schoolId);

		return res.status(200).json({
			status: 'success',
			data: movements
		});
	} catch (error: any) {
		console.error('Error in listMovements:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao listar rastreamento.'
		});
	}
};

/**
 * Get movement detail
 */
const getMovementDetail = async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.userId;
		const { id } = req.params;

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
		const movement = await service.getMovementDetail(id, schoolId);

		return res.status(200).json({
			status: 'success',
			data: movement
		});
	} catch (error: any) {
		console.error('Error in getMovementDetail:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao buscar detalhes do rastreamento.'
		});
	}
};

export const schoolTrackingController = {
	listMovements,
	getMovementDetail
};
