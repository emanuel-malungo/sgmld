import { z } from 'zod';

// ==================================
// REQUEST SCHEMAS
// ==================================

/**
 * Enum de status do pedido
 */
export const requestStatusEnum = z.enum(['PENDING', 'ACCEPTED', 'DENIED', 'COMPLETED']);

/**
 * Schema para criação de pedido (apenas escolas)
 */
export const createRequestSchema = z.object({
	requesterId: z.string().uuid('ID da instituição solicitante inválido'),
	disciplineId: z.string().uuid('ID da disciplina inválido'),
	classId: z.string().uuid('ID da classe inválido'),
	quantity: z.number().int('A quantidade deve ser um número inteiro').positive('A quantidade deve ser maior que zero'),
});

/**
 * Schema para recusa de pedido
 */
export const denyRequestSchema = z.object({
	denialReason: z.string().min(5, 'O motivo da recusa deve ter pelo menos 5 caracteres'),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type RequestStatusValue = z.infer<typeof requestStatusEnum>;
export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type DenyRequestInput = z.infer<typeof denyRequestSchema>;
