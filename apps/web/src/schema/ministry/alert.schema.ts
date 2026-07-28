import { z } from 'zod';

// ==================================
// ALERT SCHEMAS
// ==================================

/**
 * Enums
 */
export const alertTypeEnum = z.enum(['DELAY', 'INCIDENT', 'NO_STOCK', 'OTHER']);
export const alertSeverityEnum = z.enum(['HIGH', 'MEDIUM', 'LOW']);
export const alertSourceEnum = z.enum(['SYSTEM', 'MANUAL']);

/**
 * Schema para criação de alerta manual
 */
export const createAlertSchema = z.object({
	type: alertTypeEnum,
	severity: alertSeverityEnum.default('MEDIUM'),
	message: z.string().min(10, 'A mensagem deve ter pelo menos 10 caracteres'),
	location: z.string().min(3, 'A localização é obrigatória'),
	movementId: z.string().uuid().optional(),
	lotId: z.string().uuid().optional(),
	stockId: z.string().uuid().optional(),
	requestId: z.string().uuid().optional(),
});

/**
 * Schema para resolução de alerta
 */
export const resolveAlertSchema = z.object({
	resolvedBy: z.string().uuid('ID do usuário responsável é obrigatório'),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type AlertTypeValue = z.infer<typeof alertTypeEnum>;
export type AlertSeverityValue = z.infer<typeof alertSeverityEnum>;
export type AlertSourceValue = z.infer<typeof alertSourceEnum>;
export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type ResolveAlertInput = z.infer<typeof resolveAlertSchema>;
