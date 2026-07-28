import { Router } from 'express';
import { InstitutionController } from '../../controllers/ministry/institution.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const institutionController = new InstitutionController();

// Todas as rotas são protegidas
router.use(authMiddleware);

// Listagem com paginação e filtro
router.get('/', (req, res) => institutionController.list(req, res));

// Detalhes
router.get('/:id', (req, res) => institutionController.findById(req, res));

// CRUD
router.post('/', (req, res) => institutionController.create(req, res));
router.put('/:id', (req, res) => institutionController.update(req, res));
router.delete('/:id', (req, res) => institutionController.delete(req, res));

export { router as institutionRoutes };
