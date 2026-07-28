import { Request, Response } from 'express';
import { MinistryUserService } from '../../services/ministry/user.service';
import { CreateUserSchema, UpdateUserSchema, ChangePasswordSchema, UpdateStatusSchema } from '../../schema/ministry/user.schema';
import { ZodError } from 'zod';

const userService = new MinistryUserService();

export class MinistryUserController {

	async list(req: Request, res: Response): Promise<void> {
		try {
			const page = Number(req.query.page) || 1;
			const limit = Number(req.query.limit) || 10;
			const search = req.query.search as string | undefined;

			const result = await userService.list(page, limit, search);

			res.status(200).json({
				status: 'success',
				...result
			});
		} catch (error) {
			const errorMessage = (error as Error).message || 'Erro ao listar usuários';
			res.status(500).json({ status: 'error', message: errorMessage });
		}
	}

	async create(req: Request, res: Response): Promise<void> {
		try {
			const data = CreateUserSchema.parse(req.body);
			const user = await userService.create(data);
			res.status(201).json({ status: 'success', data: user });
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
			const data = UpdateUserSchema.parse(req.body);
			const user = await userService.update(id, data);
			res.status(200).json({ status: 'success', data: user });
		} catch (error) {
			if (error instanceof ZodError) {
				res.status(400).json({ status: 'error', message: 'Erro de validação', errors: (error as any).errors });
				return;
			}
			res.status(400).json({ status: 'error', message: (error as Error).message });
		}
	}

	async changeStatus(req: Request, res: Response): Promise<void> {
		try {
			const { id } = req.params;
			const data = UpdateStatusSchema.parse(req.body);
			const result = await userService.changeStatus(id, data.active);
			res.status(200).json({ status: 'success', data: result });
		} catch (error) {
			if (error instanceof ZodError) {
				res.status(400).json({ status: 'error', message: 'Erro de validação', errors: (error as any).errors });
				return;
			}
			res.status(400).json({ status: 'error', message: (error as Error).message });
		}
	}

	async changePassword(req: Request, res: Response): Promise<void> {
		try {
			const { id } = req.params;
			const data = ChangePasswordSchema.parse(req.body);
			await userService.changePassword(id, data.password);
			res.status(200).json({ status: 'success', message: 'Senha atualizada com sucesso' });
		} catch (error) {
			if (error instanceof ZodError) {
				res.status(400).json({ status: 'error', message: 'Erro de validação', errors: (error as any).errors });
				return;
			}
			res.status(400).json({ status: 'error', message: (error as Error).message });
		}
	}
}
