"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("../services/auth.service");
const auth_schema_1 = require("../schema/auth.schema");
const zod_1 = require("zod");
const authService = new auth_service_1.AuthService();
class AuthController {
    async login(req, res) {
        try {
            const data = auth_schema_1.LoginSchema.parse(req.body);
            const result = await authService.login(data);
            res.status(200).json({
                status: 'success',
                message: 'Login realizado com sucesso',
                data: result
            });
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({
                    status: 'error',
                    message: 'Erro de validação',
                    errors: error.errors
                });
                return;
            }
            const errorMessage = error.message || 'Credenciais inválidas';
            res.status(401).json({
                status: 'error',
                message: errorMessage
            });
        }
    }
    async me(req, res) {
        res.status(200).json({
            status: 'success',
            data: req.user
        });
    }
}
exports.AuthController = AuthController;
