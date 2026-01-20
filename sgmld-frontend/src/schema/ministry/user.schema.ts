import { z } from 'zod';

// ==================================
// USER SCHEMAS
// ==================================

/**
 * Schema para criação de usuário
 */
export const createUserSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
	email: z.string().email('Email inválido'),
	institutionId: z.string().uuid('ID da instituição inválido'),
	role: z.string().optional(),
});

/**
 * Schema para atualização de usuário
 */
export const updateUserSchema = z.object({
	name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres').optional(),
	email: z.string().email('Email inválido').optional(),
	institutionId: z.string().uuid('ID da instituição inválido').optional(),
});

/**
 * Schema para alteração de senha
 */
export const changePasswordSchema = z.object({
	password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
	confirmPassword: z.string().min(6, 'A confirmação de senha deve ter pelo menos 6 caracteres'),
}).refine((data) => data.password === data.confirmPassword, {
	message: 'As senhas não coincidem',
	path: ['confirmPassword'],
});

/**
 * Schema para atualização de status
 */
export const updateStatusSchema = z.object({
	active: z.boolean(),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
