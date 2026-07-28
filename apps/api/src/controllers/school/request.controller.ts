import { Request, Response } from 'express';
import { SchoolRequestService } from '../../services/school/request.service';
import { RequestStatus } from '@prisma/client';

const service = new SchoolRequestService();

/**
 * List all requests for the authenticated school
 */
const listRequests = async (req: Request, res: Response) => {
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

		// Get filters from query
		const status = req.query.status as RequestStatus | undefined;
		const search = req.query.search as string | undefined;

		const requests = await service.listRequests(schoolId, { status, search });

		return res.status(200).json({
			status: 'success',
			data: requests
		});
	} catch (error: any) {
		console.error('Error in listRequests:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao listar pedidos.'
		});
	}
};

/**
 * Get detailed information about a specific request
 */
const getRequestDetail = async (req: Request, res: Response) => {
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
		const request = await service.getRequestDetail(id, schoolId);

		return res.status(200).json({
			status: 'success',
			data: request
		});
	} catch (error: any) {
		console.error('Error in getRequestDetail:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao buscar detalhes do pedido.'
		});
	}
};

/**
 * Create batch requests (multiple discipline x class combinations)
 */
const createBatchRequests = async (req: Request, res: Response) => {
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
				message: 'Acesso negado. Apenas usuários de escolas podem criar pedidos.'
			});
		}

		const schoolId = user.institutionId;
		const { disciplineIds, classIds, quantity } = req.body;

		// Validate input
		if (!disciplineIds || !Array.isArray(disciplineIds) || disciplineIds.length === 0) {
			return res.status(400).json({
				status: 'error',
				message: 'Selecione pelo menos uma disciplina.'
			});
		}

		if (!classIds || !Array.isArray(classIds) || classIds.length === 0) {
			return res.status(400).json({
				status: 'error',
				message: 'Selecione pelo menos uma classe.'
			});
		}

		if (!quantity || quantity <= 0) {
			return res.status(400).json({
				status: 'error',
				message: 'Quantidade deve ser maior que zero.'
			});
		}

		const result = await service.createBatchRequests(schoolId, {
			disciplineIds,
			classIds,
			quantity: parseInt(quantity)
		});

		return res.status(201).json({
			status: 'success',
			data: result
		});
	} catch (error: any) {
		console.error('Error in createBatchRequests:', error);
		return res.status(500).json({
			status: 'error',
			message: error.message || 'Erro ao criar pedidos.'
		});
	}
};

export const schoolRequestController = {
	listRequests,
	getRequestDetail,
	createBatchRequests
};
