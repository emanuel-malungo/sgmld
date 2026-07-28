import { z } from 'zod';

// ==================================
// CATALOG SCHEMAS
// ==================================

/**
 * Status do catálogo
 */
export const catalogStatusEnum = z.enum(['ACTIVE', 'INACTIVE']);

// ---------------------------
// DISCIPLINAS
// ---------------------------

/**
 * Schema para criação de disciplina
 */
export const createDisciplineSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
	code: z.string().optional(),
});

/**
 * Schema para atualização de disciplina
 */
export const updateDisciplineSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres').optional(),
	code: z.string().optional(),
	status: catalogStatusEnum.optional(),
});

// ---------------------------
// CLASSES
// ---------------------------

/**
 * Schema para criação de classe
 */
export const createSchoolClassSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
});

/**
 * Schema para atualização de classe
 */
export const updateSchoolClassSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres').optional(),
	status: catalogStatusEnum.optional(),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type CreateDisciplineInput = z.infer<typeof createDisciplineSchema>;
export type UpdateDisciplineInput = z.infer<typeof updateDisciplineSchema>;
export type CreateSchoolClassInput = z.infer<typeof createSchoolClassSchema>;
export type UpdateSchoolClassInput = z.infer<typeof updateSchoolClassSchema>;
