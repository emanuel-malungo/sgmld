import bcrypt from 'bcrypt';
import { prisma } from '../../utils/prisma.utils';
import { CreateUserInput, UpdateUserInput } from '../../schema/ministry/user.schema';
import { generateSecurePassword } from '../../utils/password.utils';
import { sendWelcomeEmail } from '../../utils/email.utils';

export class MinistryUserService {

	async list(page: number = 1, limit: number = 10, search?: string) {
		const skip = (page - 1) * limit;

		const where: any = {};

		if (search) {
			where.OR = [
				{ name: { contains: search } }, // mariadb default is case insensitive for default collation usually, but prisma might handle it
				{ email: { contains: search } }
			];
		}

		const [users, total] = await Promise.all([
			prisma.user.findMany({
				where,
				skip,
				take: limit,
				select: {
					id: true,
					name: true,
					email: true,
					active: true,
					institutionId: true,
					institution: {
						select: {
							name: true,
							type: true
						}
					},
					createdAt: true
				},
				orderBy: { createdAt: 'desc' }
			}),
			prisma.user.count({ where })
		]);

		return {
			data: users,
			meta: {
				total,
				page,
				limit,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	async create(data: CreateUserInput) {
		const existingUser = await prisma.user.findUnique({
			where: { email: data.email }
		});

		if (existingUser) {
			throw new Error('Email já está em uso.');
		}

		// Gerar senha segura aleatória
		const temporaryPassword = generateSecurePassword(12);
		const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

		// Criar usuário no banco de dados
		const user = await prisma.user.create({
			data: {
				name: data.name,
				email: data.email,
				password: hashedPassword,
				institutionId: data.institutionId
			},
			include: {
				institution: {
					select: {
						name: true
					}
				}
			}
		});

		// Enviar email de boas-vindas com as credenciais
		// Não bloqueamos a criação do usuário se o email falhar
		try {
			await sendWelcomeEmail(
				user.email,
				user.name,
				temporaryPassword,
				user.institution.name
			);
			console.log(`✅ Email de boas-vindas enviado para ${user.email}`);
		} catch (emailError) {
			console.error(`⚠️ Erro ao enviar email para ${user.email}:`, emailError);
			// Continuamos mesmo se o email falhar
		}

		return user;
	}

	async update(id: string, data: UpdateUserInput) {
		const user = await prisma.user.findUnique({ where: { id } });
		if (!user) throw new Error('Usuário não encontrado');

		if (data.email && data.email !== user.email) {
			const existing = await prisma.user.findUnique({ where: { email: data.email } });
			if (existing) throw new Error('Email já está em uso.');
		}

		return await prisma.user.update({
			where: { id },
			data: {
				name: data.name,
				email: data.email,
				institutionId: data.institutionId
			}
		});
	}

	async changeStatus(id: string, active: boolean) {
		const user = await prisma.user.findUnique({ where: { id } });

		if (!user) {
			throw new Error('Usuário não encontrado.');
		}

		return await prisma.user.update({
			where: { id },
			data: { active }
		});
	}

	async changePassword(id: string, newPassword: string) {
		const hashedPassword = await bcrypt.hash(newPassword, 10);

		return await prisma.user.update({
			where: { id },
			data: { password: hashedPassword }
		});
	}
}
