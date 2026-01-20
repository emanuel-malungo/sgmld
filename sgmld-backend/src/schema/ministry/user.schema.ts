import { z } from 'zod';

export const CreateUserSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
	email: z.string().email('Email inválido'),
	institutionId: z.string().uuid('ID da instituição inválido'),
	role: z.string().optional(), // Pode ser usado para definir permissões específicas no futuro
});

export const UpdateUserSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres').optional(),
	email: z.string().email('Email inválido').optional(),
	institutionId: z.string().uuid('ID da instituição inválido').optional(),
});

export const ChangePasswordSchema = z.object({
	password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export const UpdateStatusSchema = z.object({
	active: z.boolean(), // Assumindo que pode haver um campo active no futuro, ou simulando com outra lógica
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type UpdateStatusInput = z.infer<typeof UpdateStatusSchema>;
