import { Request, Response } from 'express';
import { catalogService } from '../../services/ministry/catalog.service';
import {
	createDisciplineSchema,
	updateDisciplineSchema,
	listDisciplinesQuerySchema,
	createSchoolClassSchema,
	updateSchoolClassSchema,
	listSchoolClassesQuerySchema
} from '../../schema/ministry/catalog.schema';

export class CatalogController {
	/**
	 * =============================
	 * DISCIPLINAS
	 * =============================
	 */

	/**
	 * Criar nova disciplina
	 * POST /api/ministry/catalogs/disciplines
	 */
	async createDiscipline(req: Request, res: Response) {
		try {
			const validatedData = createDisciplineSchema.parse(req.body);

			const discipline = await catalogService.createDiscipline(validatedData);

			return res.status(201).json({
				success: true,
				message: 'Disciplina criada com sucesso',
				data: discipline
			});
		} catch (error: any) {
			console.error('Erro ao criar disciplina:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar disciplina'
			});
		}
	}

	/**
	 * Listar disciplinas
	 * GET /api/ministry/catalogs/disciplines
	 */
	async listDisciplines(req: Request, res: Response) {
		try {
			const validatedQuery = listDisciplinesQuerySchema.parse(req.query);

			const result = await catalogService.listDisciplines(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			console.error('Erro ao listar disciplinas:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar disciplinas'
			});
		}
	}

	/**
	 * Obter todas as disciplinas ativas
	 * GET /api/ministry/catalogs/disciplines/active
	 */
	async getAllActiveDisciplines(req: Request, res: Response) {
		try {
			const disciplines = await catalogService.getAllActiveDisciplines();

			return res.status(200).json({
				success: true,
				data: disciplines
			});
		} catch (error: any) {
			console.error('Erro ao obter disciplinas ativas:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao obter disciplinas ativas'
			});
		}
	}

	/**
	 * Obter disciplina por ID
	 * GET /api/ministry/catalogs/disciplines/:id
	 */
	async getDisciplineById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const discipline = await catalogService.getDisciplineById(id);

			return res.status(200).json({
				success: true,
				data: discipline
			});
		} catch (error: any) {
			console.error('Erro ao buscar disciplina:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Disciplina não encontrada'
			});
		}
	}

	/**
	 * Atualizar disciplina
	 * PUT /api/ministry/catalogs/disciplines/:id
	 */
	async updateDiscipline(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const validatedData = updateDisciplineSchema.parse(req.body);

			const discipline = await catalogService.updateDiscipline(id, validatedData);

			return res.status(200).json({
				success: true,
				message: 'Disciplina atualizada com sucesso',
				data: discipline
			});
		} catch (error: any) {
			console.error('Erro ao atualizar disciplina:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao atualizar disciplina'
			});
		}
	}

	/**
	 * Alternar status da disciplina
	 * PATCH /api/ministry/catalogs/disciplines/:id/toggle-status
	 */
	async toggleDisciplineStatus(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const discipline = await catalogService.toggleDisciplineStatus(id);

			return res.status(200).json({
				success: true,
				message: 'Status da disciplina atualizado com sucesso',
				data: discipline
			});
		} catch (error: any) {
			console.error('Erro ao alternar status da disciplina:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao alternar status da disciplina'
			});
		}
	}

	/**
	 * =============================
	 * CLASSES
	 * =============================
	 */

	/**
	 * Criar nova classe
	 * POST /api/ministry/catalogs/classes
	 */
	async createSchoolClass(req: Request, res: Response) {
		try {
			const validatedData = createSchoolClassSchema.parse(req.body);

			const schoolClass = await catalogService.createSchoolClass(validatedData);

			return res.status(201).json({
				success: true,
				message: 'Classe criada com sucesso',
				data: schoolClass
			});
		} catch (error: any) {
			console.error('Erro ao criar classe:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar classe'
			});
		}
	}

	/**
	 * Listar classes
	 * GET /api/ministry/catalogs/classes
	 */
	async listSchoolClasses(req: Request, res: Response) {
		try {
			const validatedQuery = listSchoolClassesQuerySchema.parse(req.query);

			const result = await catalogService.listSchoolClasses(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			console.error('Erro ao listar classes:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar classes'
			});
		}
	}

	/**
	 * Obter todas as classes ativas
	 * GET /api/ministry/catalogs/classes/active
	 */
	async getAllActiveSchoolClasses(req: Request, res: Response) {
		try {
			const classes = await catalogService.getAllActiveSchoolClasses();

			return res.status(200).json({
				success: true,
				data: classes
			});
		} catch (error: any) {
			console.error('Erro ao obter classes ativas:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao obter classes ativas'
			});
		}
	}

	/**
	 * Obter classe por ID
	 * GET /api/ministry/catalogs/classes/:id
	 */
	async getSchoolClassById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const schoolClass = await catalogService.getSchoolClassById(id);

			return res.status(200).json({
				success: true,
				data: schoolClass
			});
		} catch (error: any) {
			console.error('Erro ao buscar classe:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Classe não encontrada'
			});
		}
	}

	/**
	 * Atualizar classe
	 * PUT /api/ministry/catalogs/classes/:id
	 */
	async updateSchoolClass(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const validatedData = updateSchoolClassSchema.parse(req.body);

			const schoolClass = await catalogService.updateSchoolClass(id, validatedData);

			return res.status(200).json({
				success: true,
				message: 'Classe atualizada com sucesso',
				data: schoolClass
			});
		} catch (error: any) {
			console.error('Erro ao atualizar classe:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao atualizar classe'
			});
		}
	}

	/**
	 * Alternar status da classe
	 * PATCH /api/ministry/catalogs/classes/:id/toggle-status
	 */
	async toggleSchoolClassStatus(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const schoolClass = await catalogService.toggleSchoolClassStatus(id);

			return res.status(200).json({
				success: true,
				message: 'Status da classe atualizado com sucesso',
				data: schoolClass
			});
		} catch (error: any) {
			console.error('Erro ao alternar status da classe:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao alternar status da classe'
			});
		}
	}
}

export const catalogController = new CatalogController();
