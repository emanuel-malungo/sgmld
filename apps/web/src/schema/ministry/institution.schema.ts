import { z } from 'zod';

// ==================================
// INSTITUTION SCHEMAS
// ==================================

/**
 * Enum de tipos de instituição
 */
export const institutionTypeEnum = z.enum(['MINISTRY', 'PROVINCIAL', 'MUNICIPAL', 'SCHOOL']);

/**
 * Schema para criação de instituição
 */
export const createInstitutionSchema = z.object({
	name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
	type: institutionTypeEnum,
	parentId: z.string().uuid('ID da instituição pai inválido').optional().nullable(),
});

/**
 * Schema para atualização de instituição
 */
export const updateInstitutionSchema = z.object({
	name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres').optional(),
	parentId: z.string().uuid('ID da instituição pai inválido').optional().nullable(),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type InstitutionTypeValue = z.infer<typeof institutionTypeEnum>;
export type CreateInstitutionInput = z.infer<typeof createInstitutionSchema>;
export type UpdateInstitutionInput = z.infer<typeof updateInstitutionSchema>;
