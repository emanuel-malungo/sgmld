import bcrypt from 'bcrypt';
import { prisma } from '../../utils/prisma.utils';
import { isPasswordStrong } from '../../utils/password.utils';

export const getSchoolProfile = async (institutionId: string, userId: string) => {
	// Buscar usuário e instituição com hierarquia
	// A escola (InstitutionType.SCHOOL) é filha de um Município, que é filho de uma Província
	const user = await prisma.user.findUnique({
		where: { id: userId },
		select: {
			name: true,
			email: true
		}
	});

	const institution = await prisma.institution.findUnique({
		where: { id: institutionId },
		include: {
			parent: { // Municipio
				include: {
					parent: true // Provincia
				}
			}
		}
	});

	if (!user || !institution) {
		throw new Error('Perfil não encontrado.');
	}

	// Extrair dados da hierarquia
	const municipality = institution.parent;
	const province = municipality?.parent;

	return {
		name: institution.name,
		// Gerar um código fictício se não existir no banco (assumindo que o ID serve ou geramos algo visual)
		// O mock usava "ESC-LU-001". Vamos usar o ID encurtado ou algo similar
		code: `ESC-${institution.name.substring(0, 3).toUpperCase()}-${institution.id.substring(0, 4).toUpperCase()}`,
		province: province?.name || 'N/A',
		municipality: municipality?.name || 'N/A',
		director: user.name,
		email: user.email
	};
};

export const changePassword = async (userId: string, current: string, newPass: string) => {
	const user = await prisma.user.findUnique({
		where: { id: userId }
	});

	if (!user) {
		throw new Error('Usuário não encontrado.');
	}

	// Verificar senha atual
	const isMatch = await bcrypt.compare(current, user.password);
	if (!isMatch) {
		throw new Error('A senha atual está incorreta.');
	}

	// Validar força da nova senha
	if (!isPasswordStrong(newPass)) {
		throw new Error('A nova senha é muito fraca. Use pelo menos 8 caracteres com letras, números e símbolos.');
	}

	// Hash e atualizar
	const hashedPassword = await bcrypt.hash(newPass, 10);

	await prisma.user.update({
		where: { id: userId },
		data: { password: hashedPassword }
	});

	return { message: 'Senha atualizada com sucesso.' };
};
