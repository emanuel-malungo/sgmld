import { Request, Response } from 'express';
import { ProvinceProfileService } from '../../services/province/profile.service';

const list = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceProfileService();
        // Assuming req.user is populated by authMiddleware and has userId
        const userId = (req as any).user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Usuário não autenticado.' });
        }

        const profile = await service.getProfile(userId);

        return res.status(200).json({
            status: 'success',
            data: profile
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro interno do servidor.'
        });
    }
};

const updatePassword = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceProfileService();
        const userId = (req as any).user?.userId;
        const { currentPassword, newPassword } = req.body;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Usuário não autenticado.' });
        }

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                status: 'error',
                message: 'Senha atual e nova senha são obrigatórias.'
            });
        }

        const result = await service.changePassword(userId, { currentPassword, newPassword });

        return res.status(200).json({
            status: 'success',
            message: result.message
        });
    } catch (error: any) {
        return res.status(400).json({
            status: 'error',
            message: error.message || 'Erro ao alterar senha.'
        });
    }
};

const updateProfile = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceProfileService();
        const userId = (req as any).user?.userId;
        const { name, email } = req.body;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Usuário não autenticado.' });
        }

        if (!name || !email) {
            return res.status(400).json({
                status: 'error',
                message: 'Nome e e-mail são obrigatórios.'
            });
        }

        const updatedProfile = await service.updateProfile(userId, { name, email });

        return res.status(200).json({
            status: 'success',
            message: 'Perfil atualizado com sucesso.',
            data: updatedProfile
        });
    } catch (error: any) {
        return res.status(400).json({
            status: 'error',
            message: error.message || 'Erro ao atualizar perfil.'
        });
    }
};

export const provinceProfileController = {
    list,
    updatePassword,
    updateProfile
};
