import { Request, Response } from 'express';
import * as profileService from '../../services/school/profile.service';
import { TokenPayload } from '../../utils/jwt.utils';

export const getProfile = async (req: Request, res: Response) => {
	try {
		const user = (req as any).user as TokenPayload;

		if (!user || !user.institutionId) {
			return res.status(403).json({ message: 'Acesso negado.' });
		}

		const profile = await profileService.getSchoolProfile(user.institutionId, user.userId);

		res.json({
			status: 'success',
			data: profile
		});
	} catch (error) {
		console.error('Get Profile error:', error);
		res.status(500).json({ message: 'Erro ao carregar perfil.' });
	}
};

export const changePassword = async (req: Request, res: Response) => {
	try {
		const user = (req as any).user as TokenPayload;
		const { currentPassword, newPassword } = req.body;

		if (!currentPassword || !newPassword) {
			return res.status(400).json({ message: 'Todos os campos são obrigatórios.' });
		}

		const result = await profileService.changePassword(user.userId, currentPassword, newPassword);

		res.json({
			status: 'success',
			...result
		});
	} catch (error) {
		// Diferenciar erros de validação de erros de servidor
		if (error instanceof Error) {
			return res.status(400).json({ message: error.message });
		}
		console.error('Change Password error:', error);
		res.status(500).json({ message: 'Erro ao alterar senha.' });
	}
};
