import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt.utils';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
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

	const decoded = verifyToken(token);

	if (!decoded) {
		return res.status(401).json({
			status: 'error',
			message: 'Token inválido ou expirado'
		});
	}

	// Anexar usuário ao request
	// (req as any).user = decoded; // Solução temporária até extender os tipos
	req.user = decoded as TokenPayload;

	next();
};
