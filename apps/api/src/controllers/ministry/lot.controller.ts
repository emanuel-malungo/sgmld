import { Request, Response } from 'express';
import { lotService } from '../../services/ministry/lot.service';
import {
	createLotSchema,
	createBatchLotSchema,
	updateLotStatusSchema,
	listLotsQuerySchema,
	addLotHistorySchema
} from '../../schema/ministry/lot.schema';

export class LotController {
	/**
	 * Criar um novo lote
	 * POST /api/ministry/lots
	 */
	async createLot(req: Request, res: Response) {
		try {
			const validatedData = createLotSchema.parse(req.body);

			const lot = await lotService.createLot(validatedData);

			return res.status(201).json({
				success: true,
				message: 'Lote criado com sucesso',
				data: lot
			});
		} catch (error: any) {
			console.error('Erro ao criar lote:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar lote'
			});
		}
	}

	/**
	 * Criar múltiplos lotes em batch
	 * POST /api/ministry/lots/batch
	 */
	async createBatchLots(req: Request, res: Response) {
		try {
			const validatedData = createBatchLotSchema.parse(req.body);

			const result = await lotService.createBatchLots(validatedData);

			return res.status(201).json({
				success: true,
				message: `${result.created} lotes criados com sucesso`,
				data: result
			});
		} catch (error: any) {
			console.error('Erro ao criar lotes em batch:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao criar lotes em batch'
			});
		}
	}

	/**
	 * Listar lotes com filtros e paginação
	 * GET /api/ministry/lots
	 */
	async listLots(req: Request, res: Response) {
		try {
			const validatedQuery = listLotsQuerySchema.parse(req.query);

			const result = await lotService.listLots(validatedQuery);

			return res.status(200).json({
				success: true,
				data: result.data,
				pagination: result.pagination
			});
		} catch (error: any) {
			console.error('Erro ao listar lotes:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao listar lotes'
			});
		}
	}

	/**
	 * Obter detalhes de um lote específico
	 * GET /api/ministry/lots/:id
	 */
	async getLotById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			const lot = await lotService.getLotById(id);

			return res.status(200).json({
				success: true,
				data: lot
			});
		} catch (error: any) {
			console.error('Erro ao buscar lote:', error);
			return res.status(404).json({
				success: false,
				message: error.message || 'Lote não encontrado'
			});
		}
	}

	/**
	 * Atualizar status do lote
	 * PATCH /api/ministry/lots/:id/status
	 */
	async updateLotStatus(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const { status } = updateLotStatusSchema.parse(req.body);
			const { description } = req.body; // Descrição opcional

			const lot = await lotService.updateLotStatus(id, status, description);

			return res.status(200).json({
				success: true,
				message: 'Status do lote atualizado com sucesso',
				data: lot
			});
		} catch (error: any) {
			console.error('Erro ao atualizar status do lote:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao atualizar status do lote'
			});
		}
	}

	/**
	 * Adicionar entrada ao histórico do lote
	 * POST /api/ministry/lots/:id/history
	 */
	async addHistoryEntry(req: Request, res: Response) {
		try {
			const { id } = req.params;
			const validatedData = addLotHistorySchema.parse(req.body);

			const lot = await lotService.addHistoryEntry(id, validatedData);

			return res.status(200).json({
				success: true,
				message: 'Entrada adicionada ao histórico',
				data: lot
			});
		} catch (error: any) {
			console.error('Erro ao adicionar entrada ao histórico:', error);
			return res.status(400).json({
				success: false,
				message: error.message || 'Erro ao adicionar entrada ao histórico'
			});
		}
	}

	/**
	 * Obter estatísticas dos lotes
	 * GET /api/ministry/lots/stats
	 */
	async getLotStatistics(req: Request, res: Response) {
		try {
			const stats = await lotService.getLotStatistics();

			return res.status(200).json({
				success: true,
				data: stats
			});
		} catch (error: any) {
			console.error('Erro ao obter estatísticas:', error);
			return res.status(500).json({
				success: false,
				message: error.message || 'Erro ao obter estatísticas'
			});
		}
	}
}

export const lotController = new LotController();
