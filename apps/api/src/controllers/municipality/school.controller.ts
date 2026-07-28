import { Request, Response } from 'express';
import { MunicipalitySchoolService } from '../../services/municipality/school.service';

const schoolService = new MunicipalitySchoolService();

export class MunicipalitySchoolController {
	async listSchools(req: Request, res: Response) {
		try {
			const municipalityId = req.user?.institutionId;
			if (!municipalityId) {
				return res.status(401).json({ message: 'Instituição não identificada.' });
			}

			const page = Number(req.query.page) || 1;
			const limit = Number(req.query.limit) || 10;
			const search = req.query.search as string;

			const result = await schoolService.listSchools(municipalityId, { page, limit, search });

			return res.json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao listar escolas.'
			});
		}
	}
}
