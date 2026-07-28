import { Request, Response } from 'express';
import { InstitutionService } from '../../services/ministry/institution.service';
import { CreateInstitutionSchema, UpdateInstitutionSchema } from '../../schema/ministry/institution.schema';
import { ZodError } from 'zod';
import { InstitutionType } from '@prisma/client';

const institutionService = new InstitutionService();

export class InstitutionController {

	async list(req: Request, res: Response): Promise<void> {
		try {
			const page = Number(req.query.page) || 1;
			const limit = Number(req.query.limit) || 10;
			const type = req.query.type as InstitutionType | undefined;

			const result = await institutionService.list(page, limit, type);

			res.status(200).json({
				status: 'success',
				...result
			});
		} catch (error) {
			const errorMessage = (error as Error).message || 'Erro ao listar instituições';
			res.status(500).json({ status: 'error', message: errorMessage });
		}
	}

	async findById(req: Request, res: Response): Promise<void> {
		try {
			const { id } = req.params;
			const result = await institutionService.findById(id);
			res.status(200).json({ status: 'success', data: result });
		} catch (error) {
			res.status(404).json({ status: 'error', message: (error as Error).message });
		}
	}

	async create(req: Request, res: Response): Promise<void> {
		try {
			const data = CreateInstitutionSchema.parse(req.body);
			const result = await institutionService.create(data);
			res.status(201).json({ status: 'success', data: result });
		} catch (error) {
			if (error instanceof ZodError) {
				res.status(400).json({ status: 'error', message: 'Erro de validação', errors: (error as any).errors });
				return;
			}
			res.status(400).json({ status: 'error', message: (error as Error).message });
		}
	}

	async update(req: Request, res: Response): Promise<void> {
		try {
			const { id } = req.params;
			const data = UpdateInstitutionSchema.parse(req.body);
			const result = await institutionService.update(id, data);
			res.status(200).json({ status: 'success', data: result });
		} catch (error) {
			if (error instanceof ZodError) {
				res.status(400).json({ status: 'error', message: 'Erro de validação', errors: (error as any).errors });
				return;
			}
			res.status(400).json({ status: 'error', message: (error as Error).message });
		}
	}

	async delete(req: Request, res: Response): Promise<void> {
		try {
			const { id } = req.params;
			await institutionService.delete(id);
			res.status(200).json({ status: 'success', message: 'Instituição removida com sucesso' });
		} catch (error) {
			res.status(400).json({ status: 'error', message: (error as Error).message });
		}
	}
}
