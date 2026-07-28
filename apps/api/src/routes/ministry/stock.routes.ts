import { Router } from 'express';
import { stockController } from '../../controllers/ministry/stock.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * Todas as rotas requerem autenticação
 */
router.use(authMiddleware);

/**
 * @route   GET /api/ministry/stocks/stats
 * @desc    Obter estatísticas do stock
 * @access  Private
 */
router.get('/stats', (req, res) => stockController.getStockStatistics(req, res));

/**
 * @route   GET /api/ministry/stocks/history
 * @desc    Listar histórico de movimentações
 * @access  Private
 */
router.get('/history', (req, res) => stockController.listStockHistory(req, res));

/**
 * @route   POST /api/ministry/stocks/check-availability
 * @desc    Verificar disponibilidade de stock
 * @access  Private
 */
router.post('/check-availability', (req, res) => stockController.checkStockAvailability(req, res));

/**
 * @route   POST /api/ministry/stocks/adjust
 * @desc    Ajuste manual de stock (apenas Ministério)
 * @access  Private (Ministry only)
 */
router.post('/adjust', (req, res) => stockController.manualStockAdjustment(req, res));

/**
 * @route   GET /api/ministry/stocks/institution/:institutionId
 * @desc    Obter stock de uma instituição específica
 * @access  Private
 */
router.get('/institution/:institutionId', (req, res) => stockController.getStockByInstitution(req, res));

/**
 * @route   GET /api/ministry/stocks/:id
 * @desc    Obter detalhes de um stock específico
 * @access  Private
 */
router.get('/:id', (req, res) => stockController.getStockById(req, res));

/**
 * @route   GET /api/ministry/stocks
 * @desc    Listar stocks com filtros e paginação
 * @access  Private
 */
router.get('/', (req, res) => stockController.listStocks(req, res));

export default router;
