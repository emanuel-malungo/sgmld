"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.institutionRoutes = void 0;
const express_1 = require("express");
const institution_controller_1 = require("../../controllers/ministry/institution.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
exports.institutionRoutes = router;
const institutionController = new institution_controller_1.InstitutionController();
// Todas as rotas são protegidas
router.use(auth_middleware_1.authMiddleware);
// Listagem com paginação e filtro
router.get('/', (req, res) => institutionController.list(req, res));
// Detalhes
router.get('/:id', (req, res) => institutionController.findById(req, res));
// CRUD
router.post('/', (req, res) => institutionController.create(req, res));
router.put('/:id', (req, res) => institutionController.update(req, res));
router.delete('/:id', (req, res) => institutionController.delete(req, res));
