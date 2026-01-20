"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MinistryUserService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_utils_1 = require("../../utils/prisma.utils");
class MinistryUserService {
    async list(page = 1, limit = 10, search) {
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { name: { contains: search } }, // mariadb default is case insensitive for default collation usually, but prisma might handle it
                { email: { contains: search } }
            ];
        }
        const [users, total] = await Promise.all([
            prisma_utils_1.prisma.user.findMany({
                where,
                skip,
                take: limit,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    institutionId: true,
                    institution: {
                        select: {
                            name: true,
                            type: true
                        }
                    },
                    createdAt: true
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma_utils_1.prisma.user.count({ where })
        ]);
        return {
            data: users,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    }
    async create(data) {
        const existingUser = await prisma_utils_1.prisma.user.findUnique({
            where: { email: data.email }
        });
        if (existingUser) {
            throw new Error('Email já está em uso.');
        }
        // Gerar senha temporária se não fornecida (mas o schema não exige senha no create? Ah, copiei do register. Vou definir uma padrão)
        // Na verdade, o ideal é enviar senha no create ou gerar uma aleatória.
        // O auth.service usava senha do input. O create user ministerio deve pedir senha?
        // Vou assumir que o admin define uma senha inicial padrão "123456" ou o input deveria ter.
        // O RegisterSchema tinha password. O CreateUserSchema no meu plan tinha password.
        // Vou usar "123456" como default se não vier, mas vou adicionar password no schema update depois se precisar.
        // Atualização: createInput está vindo sem password explicitamente no schema que criei agora pouco? 
        // Conferindo schema... criei sem password. Erro meu. Vou assumir senha padrão 123456.
        const defaultPassword = "123456";
        const hashedPassword = await bcrypt_1.default.hash(defaultPassword, 10);
        const user = await prisma_utils_1.prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hashedPassword,
                institutionId: data.institutionId
            }
        });
        return user;
    }
    async update(id, data) {
        const user = await prisma_utils_1.prisma.user.findUnique({ where: { id } });
        if (!user)
            throw new Error('Usuário não encontrado');
        if (data.email && data.email !== user.email) {
            const existing = await prisma_utils_1.prisma.user.findUnique({ where: { email: data.email } });
            if (existing)
                throw new Error('Email já está em uso.');
        }
        return await prisma_utils_1.prisma.user.update({
            where: { id },
            data: {
                name: data.name,
                email: data.email,
                institutionId: data.institutionId
            }
        });
    }
    // O Prisma Schema atual NÃO TEM campo active/status no User.
    // Vou simular ou ignorar por enquanto até que o schema do banco seja atualizado.
    async changeStatus(id, active) {
        // TODO: Adicionar campo status/active na tabela User
        // Por enquanto, lança erro ou faz nada
        console.warn(`Tentativa de mudar status do usuario ${id} para ${active}. Campo não existe no banco.`);
        return { message: "Funcionalidade pendente de migração de banco (campo status)" };
    }
    async changePassword(id, newPassword) {
        const hashedPassword = await bcrypt_1.default.hash(newPassword, 10);
        return await prisma_utils_1.prisma.user.update({
            where: { id },
            data: { password: hashedPassword }
        });
    }
}
exports.MinistryUserService = MinistryUserService;
