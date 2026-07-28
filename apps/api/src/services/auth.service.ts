import bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma.utils';
import { signToken } from '../utils/jwt.utils';
import { LoginInput } from '../schema/auth.schema';

export class AuthService {

	async login(data: LoginInput) {
		const user = await prisma.user.findUnique({
			where: { email: data.email },
			include: { institution: true }
		});

		if (!user) {
			throw new Error('Credenciais inválidas.');
		}

		if (!user.active) {
			throw new Error('Usuário desativado. Entre em contato com o administrador.');
		}

		const isPasswordValid = await bcrypt.compare(data.password, user.password);

		if (!isPasswordValid) {
			throw new Error('Credenciais inválidas.');
		}

		// Gerar Tokens
		const accessToken = signToken({
			userId: user.id,
			name: user.name,
			email: user.email,
			institutionId: user.institutionId,
			role: user.institution.type // Usando o tipo da instituição como role por enquanto
		}, '1h');

		const refreshToken = signToken({
			userId: user.id
		}, '7d');

		return {
			user: {
				id: user.id,
				name: user.name,
				email: user.email,
				institution: {
					id: user.institution.id,
					name: user.institution.name,
					type: user.institution.type
				}
			},
			tokens: {
				accessToken,
				refreshToken
			}
		};
	}
}
