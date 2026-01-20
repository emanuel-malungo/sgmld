"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const router = (0, express_1.Router)();
exports.authRoutes = router;
const authController = new auth_controller_1.AuthController();
const auth_middleware_1 = require("../middlewares/auth.middleware");
// Binding methods to context if necessary, or just calling them directly
router.post('/login', (req, res) => authController.login(req, res));
router.get('/me', auth_middleware_1.authMiddleware, (req, res) => authController.me(req, res));
