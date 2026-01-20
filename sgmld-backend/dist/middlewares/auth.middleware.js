"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const jwt_utils_1 = require("../utils/jwt.utils");
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({
            status: 'error',
            message: 'Token não fornecido'
        });
    }
    const [, token] = authHeader.split(' ');
    if (!token) {
        return res.status(401).json({
            status: 'error',
            message: 'Token malformado'
        });
    }
    const decoded = (0, jwt_utils_1.verifyToken)(token);
    if (!decoded) {
        return res.status(401).json({
            status: 'error',
            message: 'Token inválido ou expirado'
        });
    }
    // Anexar usuário ao request
    // (req as any).user = decoded; // Solução temporária até extender os tipos
    req.user = decoded;
    next();
};
exports.authMiddleware = authMiddleware;
