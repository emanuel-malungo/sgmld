import { prisma } from '../../utils/prisma.utils';
import { RequestStatus } from '@prisma/client';

interface BatchRequestInput {
	disciplineIds: string[];
	classIds: string[];
	quantity: number;
}

interface ListRequestsFilters {
	status?: RequestStatus;
	search?: string;
}

export class SchoolRequestService {
	/**
	 * List all requests for a specific school
	 * Following business rule: Schools can only see their own requests
	 */
	async listRequests(schoolId: string, filters?: ListRequestsFilters) {
		// Validate that the institution is a school
		const school = await prisma.institution.findUnique({
			where: { id: schoolId }
		});

		if (!school) {
			throw new Error('Escola não encontrada.');
		}

		if (school.type !== 'SCHOOL') {
			throw new Error('Apenas escolas podem acessar este recurso.');
		}

		// Build filter
		const where: any = {
			requesterId: schoolId
		};

		if (filters?.status) {
			where.status = filters.status;
		}

		if (filters?.search) {
			const searchLower = filters.search.toLowerCase();
			where.OR = [
				{ discipline: { name: { contains: searchLower, mode: 'insensitive' } } },
				{ schoolClass: { name: { contains: searchLower, mode: 'insensitive' } } }
			];
		}

		const requests = await prisma.request.findMany({
			where,
			include: {
				discipline: true,
				schoolClass: true
			},
			orderBy: { createdAt: 'desc' }
		});

		return requests;
	}

	/**
	 * Get detailed information about a specific request
	 * Including history (simulated via createdAt for now)
	 */
	async getRequestDetail(requestId: string, schoolId: string) {
		const request = await prisma.request.findUnique({
			where: { id: requestId },
			include: {
				requester: true,
				discipline: true,
				schoolClass: true
			}
		});

		if (!request) {
			throw new Error('Pedido não encontrado.');
		}

		// Verify that the request belongs to this school
		if (request.requesterId !== schoolId) {
			throw new Error('Acesso negado. Este pedido não pertence a esta escola.');
		}

		// Build history based on status changes
		// In a real system, this would come from an audit log table
		const history = [
			{
				status: 'PENDING',
				date: request.createdAt.toISOString(),
				note: 'Pedido criado pela escola'
			}
		];

		if (request.status === 'ACCEPTED' || request.status === 'COMPLETED') {
			history.push({
				status: 'ACCEPTED',
				date: request.createdAt.toISOString(), // Would be actual approval date
				note: 'Aprovado pelo nível superior'
			});
		}

		if (request.status === 'DENIED') {
			history.push({
				status: 'DENIED',
				date: request.createdAt.toISOString(),
				note: request.denialReason || 'Pedido recusado'
			});
		}

		if (request.status === 'COMPLETED') {
			history.push({
				status: 'COMPLETED',
				date: request.createdAt.toISOString(),
				note: 'Pedido concluído e entregue'
			});
		}

		return {
			...request,
			history
		};
	}

	/**
	 * Create batch requests (multiple discipline x class combinations)
	 * Following business rule 7.1: Only schools can create requests
	 */
	async createBatchRequests(schoolId: string, data: BatchRequestInput) {
		// Validate school
		const school = await prisma.institution.findUnique({
			where: { id: schoolId }
		});

		if (!school) {
			throw new Error('Escola não encontrada.');
		}

		if (school.type !== 'SCHOOL') {
			throw new Error('Apenas escolas podem criar pedidos.');
		}

		// Validate quantity
		if (data.quantity <= 0) {
			throw new Error('Quantidade deve ser maior que zero.');
		}

		// Validate disciplines exist
		const disciplines = await prisma.discipline.findMany({
			where: { id: { in: data.disciplineIds } }
		});

		if (disciplines.length !== data.disciplineIds.length) {
			throw new Error('Uma ou mais disciplinas não foram encontradas.');
		}

		// Validate classes exist
		const classes = await prisma.schoolClass.findMany({
			where: { id: { in: data.classIds } }
		});

		if (classes.length !== data.classIds.length) {
			throw new Error('Uma ou mais classes não foram encontradas.');
		}

		// Create requests for each discipline x class combination
		const requestsToCreate = [];
		for (const disciplineId of data.disciplineIds) {
			for (const classId of data.classIds) {
				requestsToCreate.push({
					requesterId: schoolId,
					disciplineId,
					classId,
					quantity: data.quantity,
					status: 'PENDING' as RequestStatus
				});
			}
		}

		// Batch create all requests
		const result = await prisma.request.createMany({
			data: requestsToCreate
		});

		return {
			count: result.count,
			message: `${result.count} pedido(s) criado(s) com sucesso.`
		};
	}
}
