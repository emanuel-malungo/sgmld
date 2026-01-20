"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ministryUserRoutes = void 0;
const express_1 = require("express");
const user_controller_1 = require("../../controllers/ministry/user.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
exports.ministryUserRoutes = router;
const userController = new user_controller_1.MinistryUserController();
// Todas as rotas são protegidas
router.use(auth_middleware_1.authMiddleware);
// Listagem com paginação e busca
router.get('/', (req, res) => userController.list(req, res));
// CRUD
router.post('/', (req, res) => userController.create(req, res));
router.put('/:id', (req, res) => userController.update(req, res));
// Ações específicas
router.patch('/:id/status', (req, res) => userController.changeStatus(req, res));
router.patch('/:id/password', (req, res) => userController.changePassword(req, res));
