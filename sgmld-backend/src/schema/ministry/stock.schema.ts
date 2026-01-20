import { z } from 'zod';

export const listStockQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	institutionId: z.string().uuid().optional(),
	disciplineId: z.string().uuid().optional(),
	classId: z.string().uuid().optional(),
	search: z.string().optional()
});

export const getStockByInstitutionSchema = z.object({
	institutionId: z.string().uuid('ID da instituição deve ser um UUID válido')
});

export const listStockHistoryQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	institutionId: z.string().uuid().optional(),
	action: z.enum(['ENTRY', 'EXIT', 'ADJUSTMENT']).optional(),
	search: z.string().optional(),
	startDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
	endDate: z.string().optional().transform(val => val ? new Date(val) : undefined)
});

export const manualStockAdjustmentSchema = z.object({
	institutionId: z.string().uuid('ID da instituição deve ser um UUID válido'),
	disciplineId: z.string().uuid('ID da disciplina deve ser um UUID válido'),
	classId: z.string().uuid('ID da classe deve ser um UUID válido'),
	quantity: z.number().int('Quantidade deve ser um número inteiro'),
	reason: z.string().min(10, 'Motivo deve ter pelo menos 10 caracteres'),
	responsible: z.string().min(3, 'Nome do responsável é obrigatório')
});

export type ListStockQuery = z.infer<typeof listStockQuerySchema>;
export type GetStockByInstitutionInput = z.infer<typeof getStockByInstitutionSchema>;
export type ListStockHistoryQuery = z.infer<typeof listStockHistoryQuerySchema>;
export type ManualStockAdjustmentInput = z.infer<typeof manualStockAdjustmentSchema>;
