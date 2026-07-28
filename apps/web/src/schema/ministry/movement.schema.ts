import { z } from 'zod';

// ==================================
// MOVEMENT SCHEMAS
// ==================================

/**
 * Enum de status da movimentação
 */
export const movementStatusEnum = z.enum(['IN_TRANSIT', 'DELIVERED', 'DELAYED', 'CANCELLED']);

/**
 * Schema para criação de movimentação
 */
export const createMovementSchema = z.object({
	lotId: z.string().uuid('ID do lote inválido'),
	originId: z.string().uuid('ID da origem inválido'),
	destinationId: z.string().uuid('ID do destino inválido'),
	quantity: z.number().int().positive('Quantidade deve ser maior que zero'),
	departureDate: z.coerce.date({
		message: 'Data de saída inválida ou obrigatória'
	}),
	expectedArrival: z.coerce.date({
		message: 'Data prevista inválida ou obrigatória'
	}),
	driverName: z.string().optional(),
	vehicleModel: z.string().optional(),
	vehiclePlate: z.string().optional(),
	justification: z.string().optional(),
});

/**
 * Schema para confirmação de recebimento
 */
export const confirmReceiptSchema = z.object({
	arrivalDate: z.coerce.date().optional(),
	quantityReceived: z.number().int().positive('Quantidade recebida deve ser maior que zero').optional(),
});

/**
 * Schema para atualização de status
 */
export const updateMovementStatusSchema = z.object({
	status: movementStatusEnum,
	justification: z.string().optional(),
});

/**
 * Schema para criação de alerta manual em movimentação
 */
export const createMovementAlertSchema = z.object({
	message: z.string().min(5, 'A mensagem deve ter pelo menos 5 caracteres'),
});

// ==================================
// TIPOS INFERIDOS
// ==================================

export type MovementStatusValue = z.infer<typeof movementStatusEnum>;
export type CreateMovementInput = z.infer<typeof createMovementSchema>;
export type ConfirmReceiptInput = z.infer<typeof confirmReceiptSchema>;
export type UpdateMovementStatusInput = z.infer<typeof updateMovementStatusSchema>;
export type CreateMovementAlertInput = z.infer<typeof createMovementAlertSchema>;
