import bcrypt from 'bcrypt';
import { prisma } from '../../utils/prisma.utils';

export interface ChangePasswordInput {
    currentPassword: string;
    newPassword: string;
}

export class ProvinceProfileService {

    async getProfile(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                institution: true
            }
        });

        if (!user) {
            throw new Error('Usuário não encontrado.');
        }

        // Remover senha do retorno
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    async changePassword(userId: string, data: ChangePasswordInput) {
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            throw new Error('Usuário não encontrado.');
        }

        const isPasswordValid = await bcrypt.compare(data.currentPassword, user.password);

        if (!isPasswordValid) {
            throw new Error('A senha atual está incorreta.');
        }

        const hashedPassword = await bcrypt.hash(data.newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: {
                password: hashedPassword
            }
        });

        return { message: 'Senha alterada com sucesso.' };
    }

    async updateProfile(userId: string, data: { name: string; email: string }) {
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            throw new Error('Usuário não encontrado.');
        }

        // Check if email is already in use by another user
        if (data.email !== user.email) {
            const existingUser = await prisma.user.findUnique({
                where: { email: data.email }
            });

            if (existingUser) {
                throw new Error('Este e-mail já está em uso.');
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name: data.name,
                email: data.email
            },
            include: {
                institution: true
            }
        });

        const { password, ...userWithoutPassword } = updatedUser;
        return userWithoutPassword;
    }
}
