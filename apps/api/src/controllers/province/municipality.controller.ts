import { Request, Response } from 'express';
import { ProvinceMunicipalityService } from '../../services/province/municipality.service';

const list = async (req: Request, res: Response) => {
    try {
        const service = new ProvinceMunicipalityService();
        const institutionId = (req as any).user?.institutionId;

        if (!institutionId) {
            return res.status(401).json({ status: 'error', message: 'Instituição não identificada.' });
        }

        const municipalities = await service.listMunicipalities(institutionId);

        return res.status(200).json({
            status: 'success',
            data: municipalities
        });
    } catch (error: any) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Erro ao listar municípios.'
        });
    }
};

export const provinceMunicipalityController = {
    list
};
