import crypto from 'crypto';

// --------------------------
// PASSWORD GENERATION
// --------------------------

/**
 * Gera uma senha aleatória segura
 * @param length - Comprimento da senha (padrão: 12)
 * @returns Senha aleatória forte
 */
export const generateSecurePassword = (length: number = 12): string => {
	// Conjuntos de caracteres
	const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const lowercase = 'abcdefghijklmnopqrstuvwxyz';
	const numbers = '0123456789';
	const specialChars = '!@#$%&*-_+=';

	// Garantir pelo menos um caractere de cada tipo
	const allChars = uppercase + lowercase + numbers + specialChars;

	let password = '';

	// Adicionar pelo menos um de cada tipo
	password += uppercase[crypto.randomInt(0, uppercase.length)];
	password += lowercase[crypto.randomInt(0, lowercase.length)];
	password += numbers[crypto.randomInt(0, numbers.length)];
	password += specialChars[crypto.randomInt(0, specialChars.length)];

	// Preencher o resto aleatoriamente
	for (let i = password.length; i < length; i++) {
		password += allChars[crypto.randomInt(0, allChars.length)];
	}

	// Embaralhar a senha para não ter padrão previsível
	return password
		.split('')
		.sort(() => crypto.randomInt(0, 2) - 0.5)
		.join('');
};

/**
 * Valida se uma senha atende aos requisitos mínimos de segurança
 * @param password - Senha a ser validada
 * @returns true se a senha for válida
 */
export const isPasswordStrong = (password: string): boolean => {
	if (password.length < 8) return false;

	const hasUppercase = /[A-Z]/.test(password);
	const hasLowercase = /[a-z]/.test(password);
	const hasNumber = /[0-9]/.test(password);
	const hasSpecialChar = /[!@#$%&*\-_+=]/.test(password);

	return hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
};
