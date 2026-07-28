import { Router } from 'express';
import { movementController } from '../../controllers/ministry/movement.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * Todas as rotas requerem autenticação
 */
router.use(authMiddleware);

/**
 * @route   GET /api/ministry/movements/stats
 * @desc    Obter estatísticas das movimentações
 * @access  Private
 */
router.get('/stats', (req, res) => movementController.getMovementStatistics(req, res));

/**
 * @route   POST /api/ministry/movements/check-delayed
 * @desc    Verificar e atualizar movimentações atrasadas
 * @access  Private
 */
router.post('/check-delayed', (req, res) => movementController.checkDelayedMovements(req, res));

/**
 * @route   POST /api/ministry/movements
 * @desc    Criar uma nova movimentação
 * @access  Private
 */
router.post('/', (req, res) => movementController.createMovement(req, res));

/**
 * @route   GET /api/ministry/movements
 * @desc    Listar movimentações com filtros e paginação
 * @access  Private
 */
router.get('/', (req, res) => movementController.listMovements(req, res));

/**
 * @route   GET /api/ministry/movements/:id
 * @desc    Obter detalhes de uma movimentação específica
 * @access  Private
 */
router.get('/:id', (req, res) => movementController.getMovementById(req, res));

/**
 * @route   POST /api/ministry/movements/:id/confirm
 * @desc    Confirmar recebimento (apenas pelo destino)
 * @access  Private
 */
router.post('/:id/confirm', (req, res) => movementController.confirmReceipt(req, res));

/**
 * @route   PATCH /api/ministry/movements/:id/status
 * @desc    Atualizar status da movimentação
 * @access  Private
 */
router.patch('/:id/status', (req, res) => movementController.updateMovementStatus(req, res));

/**
 * @route   POST /api/ministry/movements/:id/alerts
 * @desc    Criar alerta para uma movimentação
 * @access  Private
 */
router.post('/:id/alerts', (req, res) => movementController.createAlert(req, res));

export default router;
