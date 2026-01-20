import { z } from 'zod';

export const createMovementSchema = z.object({
	lotId: z.string().uuid('ID do lote deve ser um UUID válido'),
	originId: z.string().uuid('ID da origem deve ser um UUID válido'),
	destinationId: z.string().uuid('ID do destino deve ser um UUID válido'),
	quantity: z.number().int().positive('Quantidade deve ser um número positivo'),
	departureDate: z.string().or(z.date()).transform(val => new Date(val)),
	expectedArrival: z.string().or(z.date()).transform(val => new Date(val)),
	driverName: z.string().optional(),
	vehicleModel: z.string().optional(),
	vehiclePlate: z.string().optional(),
	justification: z.string().optional()
});

export const confirmReceiptSchema = z.object({
	arrivalDate: z.string().or(z.date()).transform(val => new Date(val)).optional(),
	quantityReceived: z.number().int().positive().optional() // Se diferente, indica divergência
});

export const updateMovementStatusSchema = z.object({
	status: z.enum(['IN_TRANSIT', 'DELIVERED', 'DELAYED', 'CANCELLED']),
	justification: z.string().optional()
});

export const listMovementsQuerySchema = z.object({
	page: z.string().optional().transform(val => val ? parseInt(val) : 1),
	limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
	status: z.enum(['IN_TRANSIT', 'DELIVERED', 'DELAYED', 'CANCELLED']).optional(),
	search: z.string().optional(),
	originId: z.string().uuid().optional(),
	destinationId: z.string().uuid().optional(),
	lotId: z.string().uuid().optional()
});

export const createAlertSchema = z.object({
	message: z.string().min(1, 'Mensagem é obrigatória')
});

export type CreateMovementInput = z.infer<typeof createMovementSchema>;
export type ConfirmReceiptInput = z.infer<typeof confirmReceiptSchema>;
export type UpdateMovementStatusInput = z.infer<typeof updateMovementStatusSchema>;
export type ListMovementsQuery = z.infer<typeof listMovementsQuerySchema>;
export type CreateAlertInput = z.infer<typeof createAlertSchema>;
