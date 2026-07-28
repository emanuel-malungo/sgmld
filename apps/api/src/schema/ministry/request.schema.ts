import { z } from 'zod';

export const createRequestSchema = z.object({
	requesterId: z.string().uuid('ID da instituição solicitante deve ser um UUID válido'),
	disciplineId: z.string().uuid('ID da disciplina deve ser um UUID válido'),
	classId: z.string().uuid('ID da classe deve ser um UUID válido'),
	quantity: z.number().int('Quantidade deve ser um número inteiro').positive('Quantidade deve ser maior que zero')
});

export const updateRequestStatusSchema = z.object({
	status: z.enum(['PENDING', 'ACCEPTED', 'DENIED', 'COMPLETED']),
	denialReason: z.string().optional()
});

export const listRequestsQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	status: z.enum(['PENDING', 'ACCEPTED', 'DENIED', 'COMPLETED']).optional(),
	search: z.string().optional()
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateRequestStatusInput = z.infer<typeof updateRequestStatusSchema>;
export type ListRequestsQuery = z.infer<typeof listRequestsQuerySchema>;
