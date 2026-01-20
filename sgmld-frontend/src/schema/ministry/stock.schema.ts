import { z } from 'zod';

// ==================================
// STOCK SCHEMAS
// ==================================

/**
 * Enum de ações de stock
 */
export const stockActionEnum = z.enum(['ENTRY', 'EXIT', 'ADJUSTMENT']);

/**
 * Schema para ajuste manual de stock
 */
export const manualStockAdjustmentSchema = z.object({
	institutionId: z.string().uuid('ID da instituição inválido'),
	disciplineId: z.string().uuid('ID da disciplina inválido'),
	classId: z.string().uuid('ID da classe inválido'),
	quantity: z.number().int('A quantidade deve ser um número inteiro'), // Pode ser negativo para redução
	reason: z.string().min(10, 'A justificativa deve ter pelo menos 10 caracteres'),
	responsible: z.string().min(3, 'O nome do responsável é obrigatório'),
});

/**
 * Schema para verificação de disponibilidade
 */
export const checkStockAvailabilitySchema = z.object({
	institutionId: z.string().uuid('ID da instituição inválido'),
	disciplineId: z.string().uuid('ID da disciplina inválido'),
	classId: z.string().uuid('ID da classe inválido'),
	requiredQuantity: z.number().int().positive('A quantidade deve ser positiva'),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type StockActionValue = z.infer<typeof stockActionEnum>;
export type ManualStockAdjustmentInput = z.infer<typeof manualStockAdjustmentSchema>;
export type CheckStockAvailabilityInput = z.infer<typeof checkStockAvailabilitySchema>;
