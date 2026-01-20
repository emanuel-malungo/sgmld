"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateStatusSchema = exports.ChangePasswordSchema = exports.UpdateUserSchema = exports.CreateUserSchema = void 0;
const zod_1 = require("zod");
exports.CreateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
    email: zod_1.z.string().email('Email inválido'),
    institutionId: zod_1.z.string().uuid('ID da instituição inválido'),
    role: zod_1.z.string().optional(), // Pode ser usado para definir permissões específicas no futuro
});
exports.UpdateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'O nome deve ter pelo menos 2 caracteres').optional(),
    email: zod_1.z.string().email('Email inválido').optional(),
    institutionId: zod_1.z.string().uuid('ID da instituição inválido').optional(),
});
exports.ChangePasswordSchema = zod_1.z.object({
    password: zod_1.z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});
exports.UpdateStatusSchema = zod_1.z.object({
    active: zod_1.z.boolean(), // Assumindo que pode haver um campo active no futuro, ou simulando com outra lógica
});
