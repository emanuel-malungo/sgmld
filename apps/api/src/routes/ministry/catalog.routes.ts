import { Router } from 'express';
import { catalogController } from '../../controllers/ministry/catalog.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * Todas as rotas requerem autenticação
 */
router.use(authMiddleware);

/**
 * =============================
 * DISCIPLINAS
 * =============================
 */

/**
 * @route   GET /api/ministry/catalogs/disciplines/active
 * @desc    Obter todas as disciplinas ativas (sem paginação)
 * @access  Private
 */
router.get('/disciplines/active', (req, res) => catalogController.getAllActiveDisciplines(req, res));

/**
 * @route   POST /api/ministry/catalogs/disciplines
 * @desc    Criar nova disciplina
 * @access  Private (Ministry only)
 */
router.post('/disciplines', (req, res) => catalogController.createDiscipline(req, res));

/**
 * @route   GET /api/ministry/catalogs/disciplines
 * @desc    Listar disciplinas com paginação
 * @access  Private
 */
router.get('/disciplines', (req, res) => catalogController.listDisciplines(req, res));

/**
 * @route   GET /api/ministry/catalogs/disciplines/:id
 * @desc    Obter disciplina por ID
 * @access  Private
 */
router.get('/disciplines/:id', (req, res) => catalogController.getDisciplineById(req, res));

/**
 * @route   PUT /api/ministry/catalogs/disciplines/:id
 * @desc    Atualizar disciplina
 * @access  Private (Ministry only)
 */
router.put('/disciplines/:id', (req, res) => catalogController.updateDiscipline(req, res));

/**
 * @route   PATCH /api/ministry/catalogs/disciplines/:id/toggle-status
 * @desc    Alternar status da disciplina
 * @access  Private (Ministry only)
 */
router.patch('/disciplines/:id/toggle-status', (req, res) => catalogController.toggleDisciplineStatus(req, res));

/**
 * =============================
 * CLASSES
 * =============================
 */

/**
 * @route   GET /api/ministry/catalogs/classes/active
 * @desc    Obter todas as classes ativas (sem paginação)
 * @access  Private
 */
router.get('/classes/active', (req, res) => catalogController.getAllActiveSchoolClasses(req, res));

/**
 * @route   POST /api/ministry/catalogs/classes
 * @desc    Criar nova classe
 * @access  Private (Ministry only)
 */
router.post('/classes', (req, res) => catalogController.createSchoolClass(req, res));

/**
 * @route   GET /api/ministry/catalogs/classes
 * @desc    Listar classes com paginação
 * @access  Private
 */
router.get('/classes', (req, res) => catalogController.listSchoolClasses(req, res));

/**
 * @route   GET /api/ministry/catalogs/classes/:id
 * @desc    Obter classe por ID
 * @access  Private
 */
router.get('/classes/:id', (req, res) => catalogController.getSchoolClassById(req, res));

/**
 * @route   PUT /api/ministry/catalogs/classes/:id
 * @desc    Atualizar classe
 * @access  Private (Ministry only)
 */
router.put('/classes/:id', (req, res) => catalogController.updateSchoolClass(req, res));

/**
 * @route   PATCH /api/ministry/catalogs/classes/:id/toggle-status
 * @desc    Alternar status da classe
 * @access  Private (Ministry only)
 */
router.patch('/classes/:id/toggle-status', (req, res) => catalogController.toggleSchoolClassStatus(req, res));

export default router;
