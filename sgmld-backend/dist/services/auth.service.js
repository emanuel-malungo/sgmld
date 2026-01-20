"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_utils_1 = require("../utils/prisma.utils");
const jwt_utils_1 = require("../utils/jwt.utils");
class AuthService {
    async login(data) {
        const user = await prisma_utils_1.prisma.user.findUnique({
            where: { email: data.email },
            include: { institution: true }
        });
        if (!user) {
            throw new Error('Credenciais inválidas.');
        }
        const isPasswordValid = await bcrypt_1.default.compare(data.password, user.password);
        if (!isPasswordValid) {
            throw new Error('Credenciais inválidas.');
        }
        // Gerar Tokens
        const accessToken = (0, jwt_utils_1.signToken)({
            userId: user.id,
            email: user.email,
            institutionId: user.institutionId,
            role: user.institution.type // Usando o tipo da instituição como role por enquanto
        }, '1h');
        const refreshToken = (0, jwt_utils_1.signToken)({
            userId: user.id
        }, '7d');
        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                institution: {
                    id: user.institution.id,
                    name: user.institution.name,
                    type: user.institution.type
                }
            },
            tokens: {
                accessToken,
                refreshToken
            }
        };
    }
}
exports.AuthService = AuthService;
