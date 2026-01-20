import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { LoginSchema } from '../schema/auth.schema';
import { ZodError } from 'zod';

const authService = new AuthService();

export class AuthController {

	async login(req: Request, res: Response): Promise<void> {
		try {
			const data = LoginSchema.parse(req.body);

			const result = await authService.login(data);

			res.status(200).json({
				status: 'success',
				message: 'Login realizado com sucesso',
				data: result
			});
		} catch (error) {
			if (error instanceof ZodError) {
				res.status(400).json({
					status: 'error',
					message: 'Erro de validação',
					errors: (error as any).errors
				});
				return;
			}

			const errorMessage = (error as Error).message || 'Credenciais inválidas';
			res.status(401).json({
				status: 'error',
				message: errorMessage
			});
		}
	}

	async me(req: Request, res: Response): Promise<void> {
		res.status(200).json({
			status: 'success',
			data: req.user
		});
	}
}
