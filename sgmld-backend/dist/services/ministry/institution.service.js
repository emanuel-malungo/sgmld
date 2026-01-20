"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstitutionService = void 0;
const prisma_utils_1 = require("../../utils/prisma.utils");
class InstitutionService {
    async list(page = 1, limit = 10, type) {
        const skip = (page - 1) * limit;
        const where = {};
        if (type) {
            where.type = type;
        }
        const [institutions, total] = await Promise.all([
            prisma_utils_1.prisma.institution.findMany({
                where,
                skip,
                take: limit,
                include: {
                    parent: {
                        select: { name: true, type: true }
                    }
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma_utils_1.prisma.institution.count({ where })
        ]);
        return {
            data: institutions,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    }
    async findById(id) {
        const institution = await prisma_utils_1.prisma.institution.findUnique({
            where: { id },
            include: {
                parent: true,
                children: true
            }
        });
        if (!institution)
            throw new Error('Instituição não encontrada');
        return institution;
    }
    async create(data) {
        // Validação de Hierarquia
        if (data.type === 'MINISTRY') {
            if (data.parentId) {
                throw new Error('Instituição do tipo MINISTRY não deve ter pai.');
            }
            // Garantir que só exista um ministério
            const existingMinistry = await prisma_utils_1.prisma.institution.findFirst({
                where: { type: 'MINISTRY' }
            });
            if (existingMinistry) {
                throw new Error('Já existe um Ministério cadastrado.');
            }
        }
        else {
            if (!data.parentId) {
                throw new Error(`Instituição do tipo ${data.type} deve ter uma instituição pai.`);
            }
            const parent = await prisma_utils_1.prisma.institution.findUnique({
                where: { id: data.parentId }
            });
            if (!parent) {
                throw new Error('Instituição pai não encontrada.');
            }
            this.validateHierarchy(data.type, parent.type);
        }
        return await prisma_utils_1.prisma.institution.create({
            data: {
                name: data.name,
                type: data.type,
                parentId: data.parentId
            }
        });
    }
    async update(id, data) {
        const institution = await prisma_utils_1.prisma.institution.findUnique({ where: { id } });
        if (!institution)
            throw new Error('Instituição não encontrada');
        if (data.parentId) {
            // Se estiver alterando o pai, validar nova hierarquia
            const parent = await prisma_utils_1.prisma.institution.findUnique({
                where: { id: data.parentId }
            });
            if (!parent) {
                throw new Error('Nova instituição pai não encontrada.');
            }
            this.validateHierarchy(institution.type, parent.type);
        }
        return await prisma_utils_1.prisma.institution.update({
            where: { id },
            data: {
                name: data.name,
                parentId: data.parentId
            }
        });
    }
    async delete(id) {
        const institution = await prisma_utils_1.prisma.institution.findUnique({
            where: { id },
            include: { children: true, users: true }
        });
        if (!institution)
            throw new Error('Instituição não encontrada');
        if (institution.children.length > 0) {
            throw new Error('Não é possível excluir instituição que possui sub-instituições.');
        }
        if (institution.users.length > 0) {
            throw new Error('Não é possível excluir instituição que possui usuários vinculados.');
        }
        return await prisma_utils_1.prisma.institution.delete({ where: { id } });
    }
    validateHierarchy(childType, parentType) {
        const validParent = {
            'PROVINCIAL': 'MINISTRY',
            'MUNICIPAL': 'PROVINCIAL',
            'SCHOOL': 'MUNICIPAL'
        };
        if (validParent[childType] !== parentType) {
            throw new Error(`Hierarquia inválida: ${childType} não pode ser filha de ${parentType}. Deveria ser filha de ${validParent[childType]}.`);
        }
    }
}
exports.InstitutionService = InstitutionService;
