import { Request, Response } from 'express';
import { ProvinceReportService } from '../../services/province/report.service';
import { prisma } from '../../utils/prisma.utils';

const getReportData = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceReportService();
        const userId = (req as any).user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Usuário não autenticado.' });
        }

        // Get user's institution ID directly
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { institution: true }
        });

        if (!user || user.institution.type !== 'PROVINCIAL') {
            return res.status(403).json({ status: 'error', message: 'Acesso negado. Apenas usuários provinciais podem acessar este recurso.' });
        }

        // The user's institution ID IS the province ID in this hierarchy context
        const provinceId = user.institutionId;

        const data = await service.getReportStats(provinceId);

        return res.status(200).json({
            status: 'success',
            data
        });
    } catch (error: any) {
        console.error('Error in getReportData:', error);
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao buscar dados do relatório.'
        });
    }
};

export const provinceReportController = {
    getReportData
};
