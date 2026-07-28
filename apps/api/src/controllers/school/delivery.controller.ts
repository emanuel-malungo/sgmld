import { Request, Response } from 'express';
import { SchoolDeliveryService } from '../../services/school/delivery.service';

const service = new SchoolDeliveryService();

/**
 * List pending deliveries for the authenticated school
 */
const listPendingDeliveries = async (req: Request, res: Response) => {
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
		const deliveries = await service.listPendingDeliveries(schoolId);

		return res.status(200).json({
			status: 'success',
			data: deliveries
		});
	} catch (error: any) {
		console.error('Error in listPendingDeliveries:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao listar entregas pendentes.'
		});
	}
};

/**
 * Confirm delivery receipt
 */
const confirmDelivery = async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.userId;
		const { id } = req.params;
		const { hasIssues, observation } = req.body;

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
				message: 'Acesso negado. Apenas usuários de escolas podem confirmar entregas.'
			});
		}

		const schoolId = user.institutionId;
		const result = await service.confirmDelivery(id, schoolId, { hasIssues, observation });

		return res.status(200).json({
			status: 'success',
			data: result,
			message: 'Entrega confirmada com sucesso. Stock atualizado.'
		});
	} catch (error: any) {
		console.error('Error in confirmDelivery:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao confirmar entrega.'
		});
	}
};

/**
 * Get delivery history
 */
const getDeliveryHistory = async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.userId;
		const search = req.query.search as string | undefined;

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
		const history = await service.getDeliveryHistory(schoolId, search);

		return res.status(200).json({
			status: 'success',
			data: history
		});
	} catch (error: any) {
		console.error('Error in getDeliveryHistory:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao buscar histórico de entregas.'
		});
	}
};

export const schoolDeliveryController = {
	listPendingDeliveries,
	confirmDelivery,
	getDeliveryHistory
};
