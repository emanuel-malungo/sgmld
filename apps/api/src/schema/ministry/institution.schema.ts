import { z } from 'zod';

export const InstitutionTypeEnum = z.enum(['MINISTRY', 'PROVINCIAL', 'MUNICIPAL', 'SCHOOL']);

export const CreateInstitutionSchema = z.object({
	name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
	type: InstitutionTypeEnum,
	parentId: z.string().uuid().optional().nullable(),
});

export const UpdateInstitutionSchema = z.object({
	name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres').optional(),
	parentId: z.string().uuid().optional().nullable(),
});

export type CreateInstitutionInput = z.infer<typeof CreateInstitutionSchema>;
export type UpdateInstitutionInput = z.infer<typeof UpdateInstitutionSchema>;
