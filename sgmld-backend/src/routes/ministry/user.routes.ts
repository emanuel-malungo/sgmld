import { Router } from 'express';
import { MinistryUserController } from '../../controllers/ministry/user.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const userController = new MinistryUserController();

// Todas as rotas são protegidas
router.use(authMiddleware);

// Listagem com paginação e busca
router.get('/', (req, res) => userController.list(req, res));

// CRUD
router.post('/', (req, res) => userController.create(req, res));
router.put('/:id', (req, res) => userController.update(req, res));

// Ações específicas
router.patch('/:id/status', (req, res) => userController.changeStatus(req, res));
router.patch('/:id/password', (req, res) => userController.changePassword(req, res));

export { router as ministryUserRoutes };
