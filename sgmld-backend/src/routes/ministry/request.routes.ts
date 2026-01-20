import { Router } from 'express';
import { RequestController } from '../../controllers/ministry/request.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const requestController = new RequestController();

/**
 * Pedidos - Rotas do Ministério
 * Todas as rotas requerem autenticação
 */

// Listar pedidos com filtros e paginação
router.get('/', authMiddleware, (req, res) => requestController.listRequests(req, res));

// Obter detalhes de um pedido
router.get('/:id', authMiddleware, (req, res) => requestController.getRequest(req, res));

// Criar novo pedido (apenas escolas)
router.post('/', authMiddleware, (req, res) => requestController.createRequest(req, res));

// Aceitar pedido (apenas niveis superiores)
router.patch('/:id/accept', authMiddleware, (req, res) => requestController.acceptRequest(req, res));

// Recusar pedido com motivo
router.patch('/:id/deny', authMiddleware, (req, res) => requestController.denyRequest(req, res));

// Completar pedido
router.patch('/:id/complete', authMiddleware, (req, res) => requestController.completeRequest(req, res));

// ⚠️ BLOQUEIO: Pedidos NUNCA podem ser deletados (regra de negócio)
router.delete('/:id', authMiddleware, (req, res) => requestController.deleteRequest(req, res));

export default router;
