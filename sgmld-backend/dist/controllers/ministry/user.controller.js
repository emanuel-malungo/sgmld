"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MinistryUserController = void 0;
const user_service_1 = require("../../services/ministry/user.service");
const user_schema_1 = require("../../schema/ministry/user.schema");
const zod_1 = require("zod");
const userService = new user_service_1.MinistryUserService();
class MinistryUserController {
    async list(req, res) {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;
            const search = req.query.search;
            const result = await userService.list(page, limit, search);
            res.status(200).json({
                status: 'success',
                ...result
            });
        }
        catch (error) {
            const errorMessage = error.message || 'Erro ao listar usuários';
            res.status(500).json({ status: 'error', message: errorMessage });
        }
    }
    async create(req, res) {
        try {
            const data = user_schema_1.CreateUserSchema.parse(req.body);
            const user = await userService.create(data);
            res.status(201).json({ status: 'success', data: user });
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({ status: 'error', message: 'Erro de validação', errors: error.errors });
                return;
            }
            res.status(400).json({ status: 'error', message: error.message });
        }
    }
    async update(req, res) {
        try {
            const { id } = req.params;
            const data = user_schema_1.UpdateUserSchema.parse(req.body);
            const user = await userService.update(id, data);
            res.status(200).json({ status: 'success', data: user });
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({ status: 'error', message: 'Erro de validação', errors: error.errors });
                return;
            }
            res.status(400).json({ status: 'error', message: error.message });
        }
    }
    async changeStatus(req, res) {
        try {
            const { id } = req.params;
            const data = user_schema_1.UpdateStatusSchema.parse(req.body);
            const result = await userService.changeStatus(id, data.active);
            res.status(200).json({ status: 'success', data: result });
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({ status: 'error', message: 'Erro de validação', errors: error.errors });
                return;
            }
            res.status(400).json({ status: 'error', message: error.message });
        }
    }
    async changePassword(req, res) {
        try {
            const { id } = req.params;
            const data = user_schema_1.ChangePasswordSchema.parse(req.body);
            await userService.changePassword(id, data.password);
            res.status(200).json({ status: 'success', message: 'Senha atualizada com sucesso' });
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({ status: 'error', message: 'Erro de validação', errors: error.errors });
                return;
            }
            res.status(400).json({ status: 'error', message: error.message });
        }
    }
}
exports.MinistryUserController = MinistryUserController;
