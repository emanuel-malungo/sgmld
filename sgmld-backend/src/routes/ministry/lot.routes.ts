import { Router } from 'express';
import { lotController } from '../../controllers/ministry/lot.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * Todas as rotas requerem autenticação
 */
router.use(authMiddleware);

/**
 * @route   GET /api/ministry/lots/stats
 * @desc    Obter estatísticas dos lotes
 * @access  Private
 */
router.get('/stats', (req, res) => lotController.getLotStatistics(req, res));

/**
 * @route   POST /api/ministry/lots/batch
 * @desc    Criar múltiplos lotes em batch
 * @access  Private
 */
router.post('/batch', (req, res) => lotController.createBatchLots(req, res));

/**
 * @route   POST /api/ministry/lots
 * @desc    Criar um novo lote
 * @access  Private
 */
router.post('/', (req, res) => lotController.createLot(req, res));

/**
 * @route   GET /api/ministry/lots
 * @desc    Listar lotes com filtros e paginação
 * @access  Private
 */
router.get('/', (req, res) => lotController.listLots(req, res));

/**
 * @route   GET /api/ministry/lots/:id
 * @desc    Obter detalhes de um lote específico
 * @access  Private
 */
router.get('/:id', (req, res) => lotController.getLotById(req, res));

/**
 * @route   PATCH /api/ministry/lots/:id/status
 * @desc    Atualizar status do lote
 * @access  Private
 */
router.patch('/:id/status', (req, res) => lotController.updateLotStatus(req, res));

/**
 * @route   POST /api/ministry/lots/:id/history
 * @desc    Adicionar entrada ao histórico do lote
 * @access  Private
 */
router.post('/:id/history', (req, res) => lotController.addHistoryEntry(req, res));

export default router;
