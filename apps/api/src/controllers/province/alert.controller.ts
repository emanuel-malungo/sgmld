import { Request, Response } from 'express';
import * as alertService from '../../services/province/alert.service';
import { TokenPayload } from '../../utils/jwt.utils';

export const getAlerts = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user as TokenPayload;

        if (!user || !user.institutionId) {
            return res.status(403).json({ message: 'Acesso negado: Instituição não definida' });
        }

        const alerts = await alertService.listAlerts(user.institutionId);
        res.json({ data: alerts });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar alertas' });
    }
};
