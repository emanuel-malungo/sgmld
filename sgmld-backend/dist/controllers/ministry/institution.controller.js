"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstitutionController = void 0;
const institution_service_1 = require("../../services/ministry/institution.service");
const institution_schema_1 = require("../../schema/ministry/institution.schema");
const zod_1 = require("zod");
const institutionService = new institution_service_1.InstitutionService();
class InstitutionController {
    async list(req, res) {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;
            const type = req.query.type;
            const result = await institutionService.list(page, limit, type);
            res.status(200).json({
                status: 'success',
                ...result
            });
        }
        catch (error) {
            const errorMessage = error.message || 'Erro ao listar instituições';
            res.status(500).json({ status: 'error', message: errorMessage });
        }
    }
    async findById(req, res) {
        try {
            const { id } = req.params;
            const result = await institutionService.findById(id);
            res.status(200).json({ status: 'success', data: result });
        }
        catch (error) {
            res.status(404).json({ status: 'error', message: error.message });
        }
    }
    async create(req, res) {
        try {
            const data = institution_schema_1.CreateInstitutionSchema.parse(req.body);
            const result = await institutionService.create(data);
            res.status(201).json({ status: 'success', data: result });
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
            const data = institution_schema_1.UpdateInstitutionSchema.parse(req.body);
            const result = await institutionService.update(id, data);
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
    async delete(req, res) {
        try {
            const { id } = req.params;
            await institutionService.delete(id);
            res.status(200).json({ status: 'success', message: 'Instituição removida com sucesso' });
        }
        catch (error) {
            res.status(400).json({ status: 'error', message: error.message });
        }
    }
}
exports.InstitutionController = InstitutionController;
