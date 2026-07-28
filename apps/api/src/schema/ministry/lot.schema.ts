import { z } from 'zod';

export const createLotSchema = z.object({
	disciplineId: z.string().uuid('ID da disciplina deve ser um UUID válido'),
	classId: z.string().uuid('ID da classe deve ser um UUID válido'),
	quantity: z.number().int('Quantidade deve ser um número inteiro').positive('Quantidade deve ser maior que zero'),
	originId: z.string().uuid('ID da origem deve ser um UUID válido').optional(), // Opcional, pode ser definido automaticamente
	// Removido: destinationId - destino é definido via Movement, não na criação do lote
});

export const createBatchLotSchema = z.object({
	disciplineIds: z.array(z.string().uuid('ID da disciplina deve ser um UUID válido')).min(1, 'Selecione pelo menos uma disciplina'),
	classIds: z.array(z.string().uuid('ID da classe deve ser um UUID válido')).min(1, 'Selecione pelo menos uma classe'),
	quantity: z.number().int('Quantidade deve ser um número inteiro').positive('Quantidade deve ser maior que zero'),
	originId: z.string().uuid('ID da origem deve ser um UUID válido').optional(),
	// Removido: destinationId - destino é definido via Movement, não na criação do lote
});

export const updateLotStatusSchema = z.object({
	status: z.enum(['AVAILABLE', 'PENDING', 'DISTRIBUTED', 'EXHAUSTED'])
});

export const listLotsQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	status: z.enum(['AVAILABLE', 'PENDING', 'DISTRIBUTED', 'EXHAUSTED']).optional(),
	search: z.string().optional(), // Pesquisa por código, disciplina ou classe
	disciplineId: z.string().uuid().optional(),
	classId: z.string().uuid().optional(),
	originId: z.string().uuid().optional(),
	destinationId: z.string().uuid().optional()
});

export const addLotHistorySchema = z.object({
	action: z.string().min(1, 'Ação é obrigatória'),
	description: z.string().min(1, 'Descrição é obrigatória'),
	type: z.enum(['system', 'transport', 'success', 'error']).default('system')
});

export type CreateLotInput = z.infer<typeof createLotSchema>;
export type CreateBatchLotInput = z.infer<typeof createBatchLotSchema>;
export type UpdateLotStatusInput = z.infer<typeof updateLotStatusSchema>;
export type ListLotsQuery = z.infer<typeof listLotsQuerySchema>;
export type AddLotHistoryInput = z.infer<typeof addLotHistorySchema>;
