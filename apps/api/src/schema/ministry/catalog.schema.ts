import { z } from 'zod';

// Discipline Schemas
export const createDisciplineSchema = z.object({
	name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
	code: z.string().optional()
});

export const updateDisciplineSchema = z.object({
	name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
	code: z.string().optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']).optional()
});

export const listDisciplinesQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
	search: z.string().optional()
});

// SchoolClass Schemas
export const createSchoolClassSchema = z.object({
	name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres')
});

export const updateSchoolClassSchema = z.object({
	name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']).optional()
});

export const listSchoolClassesQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
	search: z.string().optional()
});

export type CreateDisciplineInput = z.infer<typeof createDisciplineSchema>;
export type UpdateDisciplineInput = z.infer<typeof updateDisciplineSchema>;
export type ListDisciplinesQuery = z.infer<typeof listDisciplinesQuerySchema>;

export type CreateSchoolClassInput = z.infer<typeof createSchoolClassSchema>;
export type UpdateSchoolClassInput = z.infer<typeof updateSchoolClassSchema>;
export type ListSchoolClassesQuery = z.infer<typeof listSchoolClassesQuerySchema>;
