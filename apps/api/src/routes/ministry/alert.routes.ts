import { Router } from 'express';
import { alertController } from '../../controllers/ministry/alert.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * Todas as rotas requerem autenticação
 */
router.use(authMiddleware);

/**
 * @route   GET /api/ministry/alerts/statistics
 * @desc    Obter estatísticas de alertas
 * @access  Private
 */
router.get('/statistics', (req, res) => alertController.getStatistics(req, res));

/**
 * @route   GET /api/ministry/alerts/high-priority
 * @desc    Obter alertas não resolvidos de alta prioridade
 * @access  Private
 */
router.get('/high-priority', (req, res) => alertController.getHighPriorityAlerts(req, res));

/**
 * @route   POST /api/ministry/alerts
 * @desc    Criar novo alerta manual
 * @access  Private (Ministry only)
 */
router.post('/', (req, res) => alertController.createAlert(req, res));

/**
 * @route   GET /api/ministry/alerts
 * @desc    Listar alertas com filtros e paginação
 * @access  Private
 */
router.get('/', (req, res) => alertController.listAlerts(req, res));

/**
 * @route   GET /api/ministry/alerts/:id
 * @desc    Obter alerta por ID
 * @access  Private
 */
router.get('/:id', (req, res) => alertController.getAlertById(req, res));

/**
 * @route   PATCH /api/ministry/alerts/:id/resolve
 * @desc    Marcar alerta como resolvido
 * @access  Private (Ministry only)
 */
router.patch('/:id/resolve', (req, res) => alertController.resolveAlert(req, res));

export default router;
