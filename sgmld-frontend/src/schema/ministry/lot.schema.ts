import { z } from 'zod';

// ==================================
// LOT SCHEMAS
// ==================================

/**
 * Enum de status do lote
 */
export const lotStatusEnum = z.enum(['AVAILABLE', 'PENDING', 'DISTRIBUTED', 'EXHAUSTED']);

/**
 * Enum de tipos de histórico do lote
 */
export const lotHistoryTypeEnum = z.enum(['system', 'transport', 'success', 'error']);

/**
 * Schema para criação de lote individual
 */
export const createLotSchema = z.object({
	disciplineId: z.string().uuid('ID da disciplina inválido'),
	classId: z.string().uuid('ID da classe inválido'),
	quantity: z.number().int('A quantidade deve ser um número inteiro').positive('A quantidade deve ser maior que zero'),
	originId: z.string().uuid('ID da origem inválido').optional(), // Se não informado, usar Armazém Central
	destinationId: z.string().uuid('ID do destino inválido'),
});

/**
 * Schema para criação de lotes em batch
 */
export const createBatchLotSchema = z.object({
	disciplineIds: z.array(z.string().uuid('ID da disciplina inválido')).min(1, 'Selecione pelo menos uma disciplina'),
	classIds: z.array(z.string().uuid('ID da classe inválido')).min(1, 'Selecione pelo menos uma classe'),
	quantity: z.number().int('A quantidade deve ser um número inteiro').positive('A quantidade deve ser maior que zero'),
	originId: z.string().uuid('ID da origem inválido').optional(),
	destinationId: z.string().uuid('ID do destino inválido'),
});

/**
 * Schema para atualização de status do lote
 */
export const updateLotStatusSchema = z.object({
	status: lotStatusEnum,
	actionDescription: z.string().optional(),
});

/**
 * Schema para adicionar entrada manual ao histórico
 */
export const addLotHistorySchema = z.object({
	action: z.string().min(3, 'Ação deve ter pelo menos 3 caracteres'),
	description: z.string().min(5, 'Descrição deve ter pelo menos 5 caracteres'),
	type: lotHistoryTypeEnum,
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type LotStatusValue = z.infer<typeof lotStatusEnum>;
export type LotHistoryTypValue = z.infer<typeof lotHistoryTypeEnum>;
export type CreateLotInput = z.infer<typeof createLotSchema>;
export type CreateBatchLotInput = z.infer<typeof createBatchLotSchema>;
export type UpdateLotStatusInput = z.infer<typeof updateLotStatusSchema>;
export type AddLotHistoryInput = z.infer<typeof addLotHistorySchema>;
