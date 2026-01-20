"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateInstitutionSchema = exports.CreateInstitutionSchema = exports.InstitutionTypeEnum = void 0;
const zod_1 = require("zod");
exports.InstitutionTypeEnum = zod_1.z.enum(['MINISTRY', 'PROVINCIAL', 'MUNICIPAL', 'SCHOOL']);
exports.CreateInstitutionSchema = zod_1.z.object({
    name: zod_1.z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
    type: exports.InstitutionTypeEnum,
    parentId: zod_1.z.string().uuid().optional().nullable(),
});
exports.UpdateInstitutionSchema = zod_1.z.object({
    name: zod_1.z.string().min(3, 'O nome deve ter pelo menos 3 caracteres').optional(),
    parentId: zod_1.z.string().uuid().optional().nullable(),
});
