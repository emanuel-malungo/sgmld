import { z } from 'zod';

/**
 * Enums
 */
export const AlertTypeEnum = z.enum(['DELAY', 'INCIDENT', 'NO_STOCK', 'OTHER']);
export const AlertSeverityEnum = z.enum(['HIGH', 'MEDIUM', 'LOW']);
export const AlertSourceEnum = z.enum(['SYSTEM', 'MANUAL']);

/**
 * Schema para criar alerta manual
 */
export const createAlertSchema = z.object({
	type: AlertTypeEnum,
	severity: AlertSeverityEnum.default('MEDIUM'),
	message: z.string().min(10, 'Mensagem deve ter pelo menos 10 caracteres'),
	location: z.string().min(3, 'Localização obrigatória'),
	movementId: z.string().uuid().optional(),
	lotId: z.string().uuid().optional(),
	stockId: z.string().uuid().optional(),
	requestId: z.string().uuid().optional(),
});

/**
 * Schema para criar alerta automático do sistema
 */
export const createSystemAlertSchema = z.object({
	type: AlertTypeEnum,
	severity: AlertSeverityEnum,
	message: z.string().min(1),
	location: z.string().optional(),
	movementId: z.string().uuid().optional(),
	lotId: z.string().uuid().optional(),
	stockId: z.string().uuid().optional(),
	requestId: z.string().uuid().optional(),
});

/**
 * Schema para marcar alerta como resolvido
 */
export const resolveAlertSchema = z.object({
	resolvedBy: z.string().uuid(),
});

/**
 * Schema para listar alertas
 */
export const listAlertsQuerySchema = z.object({
	page: z.string().optional().default('1').transform(Number),
	limit: z.string().optional().default('20').transform(Number),
	search: z.string().optional(),
	type: AlertTypeEnum.optional(),
	severity: AlertSeverityEnum.optional(),
	source: AlertSourceEnum.optional(),
	resolved: z.string().optional().transform(val => val === 'true' ? true : val === 'false' ? false : undefined),
	movementId: z.string().uuid().optional(),
	lotId: z.string().uuid().optional(),
	stockId: z.string().uuid().optional(),
	requestId: z.string().uuid().optional(),
});

export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type CreateSystemAlertInput = z.infer<typeof createSystemAlertSchema>;
export type ResolveAlertInput = z.infer<typeof resolveAlertSchema>;
export type ListAlertsQuery = z.infer<typeof listAlertsQuerySchema>;
