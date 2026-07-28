import { prisma } from '../src/utils/prisma.utils';
import bcrypt from 'bcrypt';

async function main() {
	console.log('🌱 Starting seed...');

	// 1. Create or Find Ministry Institution
	const ministryName = 'Ministério da Educação';
	let ministry = await prisma.institution.findFirst({
		where: { type: 'MINISTRY' },
	});

	if (!ministry) {
		console.log('Creating Ministry Institution...');
		ministry = await prisma.institution.create({
			data: {
				name: ministryName,
				type: 'MINISTRY',
			},
		});
		console.log(`✅ Ministry created: ${ministry.name} (${ministry.id})`);
	} else {
		console.log(`ℹ️ Ministry already exists: ${ministry.name} (${ministry.id})`);
	}

	// 2. Create Admin User
	const adminEmail = 'emanuelmalungo856@gmail.com';
	const existingUser = await prisma.user.findUnique({
		where: { email: adminEmail },
	});

	if (!existingUser) {
		console.log('Creating Admin User...');
		const hashedPassword = await bcrypt.hash('Malungo@123', 10);

		const user = await prisma.user.create({
			data: {
				name: 'Emanuel Malungo',
				email: adminEmail,
				password: hashedPassword,
				active: true,
				institutionId: ministry!.id,
			},
		});
		console.log(`✅ User created: ${user.name} (${user.email})`);
		console.log(`🔑 Password: 123456`);
	} else {
		console.log(`ℹ️ User already exists: ${existingUser.email}`);
	}

	// 3. Create Disciplines (Catálogo de Disciplinas)
	console.log('Creating Disciplines...');
	const disciplines = [
		{ name: 'Língua Portuguesa', code: 'LP' },
		{ name: 'Matemática', code: 'MAT' },
		{ name: 'História', code: 'HIS' },
		{ name: 'Geografia', code: 'GEO' },
		{ name: 'Ciências Naturais', code: 'CN' },
		{ name: 'Física', code: 'FIS' },
		{ name: 'Química', code: 'QUI' },
		{ name: 'Biologia', code: 'BIO' },
		{ name: 'Inglês', code: 'ING' },
		{ name: 'Francês', code: 'FRA' },
		{ name: 'Educação Física', code: 'EDF' },
		{ name: 'Educação Moral e Cívica', code: 'EMC' },
	];

	const createdDisciplines = [];
	for (const disc of disciplines) {
		const existing = await prisma.discipline.findUnique({
			where: { code: disc.code },
		});

		if (!existing) {
			const created = await prisma.discipline.create({
				data: disc,
			});
			createdDisciplines.push(created);
			console.log(`✅ Discipline created: ${created.name} (${created.code})`);
		} else {
			createdDisciplines.push(existing);
			console.log(`ℹ️ Discipline already exists: ${existing.name} (${existing.code})`);
		}
	}

	// 4. Create School Classes (Catálogo de Classes)
	console.log('Creating School Classes...');
	const schoolClasses = [
		{ name: '1ª Classe' },
		{ name: '2ª Classe' },
		{ name: '3ª Classe' },
		{ name: '4ª Classe' },
		{ name: '5ª Classe' },
		{ name: '6ª Classe' },
		{ name: '7ª Classe' },
		{ name: '8ª Classe' },
		{ name: '9ª Classe' },
		{ name: '10ª Classe' },
		{ name: '11ª Classe' },
		{ name: '12ª Classe' },
		{ name: '13ª Classe' },
	];

	const createdClasses = [];
	for (const sc of schoolClasses) {
		const existing = await prisma.schoolClass.findUnique({
			where: { name: sc.name },
		});

		if (!existing) {
			const created = await prisma.schoolClass.create({
				data: sc,
			});
			createdClasses.push(created);
			console.log(`✅ School Class created: ${created.name}`);
		} else {
			createdClasses.push(existing);
			console.log(`ℹ️ School Class already exists: ${existing.name}`);
		}
	}

	// 5. Create Provincial Institutions
	console.log('Creating Provincial Institutions...');
	const provinces = [
		{ name: 'Direção Provincial de Educação de Luanda', type: 'PROVINCIAL' as const },
		{ name: 'Direção Provincial de Educação de Benguela', type: 'PROVINCIAL' as const },
		{ name: 'Direção Provincial de Educação de Huambo', type: 'PROVINCIAL' as const },
		{ name: 'Direção Provincial de Educação de Cabinda', type: 'PROVINCIAL' as const },
		{ name: 'Direção Provincial de Educação do Cunene', type: 'PROVINCIAL' as const },
	];

	const createdProvinces = [];
	for (const prov of provinces) {
		const existing = await prisma.institution.findFirst({
			where: { name: prov.name, type: 'PROVINCIAL' },
		});

		if (!existing) {
			const created = await prisma.institution.create({
				data: {
					...prov,
					parentId: ministry!.id,
				},
			});
			createdProvinces.push(created);
			console.log(`✅ Provincial Institution created: ${created.name}`);
		} else {
			createdProvinces.push(existing);
			console.log(`ℹ️ Provincial Institution already exists: ${existing.name}`);
		}
	}

	// 5.1 Create Provincial User (Luanda)
	console.log('Creating Provincial User...');
	const provincialUserEmail = 'provincia.luanda@med.gov.ao';
	const existingProvincialUser = await prisma.user.findUnique({
		where: { email: provincialUserEmail },
	});

	if (!existingProvincialUser) {
		const hashedPassword = await bcrypt.hash('Malungo@123', 10);
		const user = await prisma.user.create({
			data: {
				name: 'Diretor Provincial Luanda',
				email: provincialUserEmail,
				password: hashedPassword,
				active: true,
				institutionId: createdProvinces[0].id, // Luanda
			},
		});
		console.log(`✅ Provincial User created: ${user.name} (${user.email})`);
		console.log(`🔑 Password: 123456`);
	} else {
		console.log(`ℹ️ Provincial User already exists: ${existingProvincialUser.email}`);
	}

	// 6. Create Municipal Institutions (example for Luanda)
	console.log('Creating Municipal Institutions...');
	const luandaProvince = createdProvinces[0]; // Luanda
	const municipalities = [
		{ name: 'Repartição Municipal de Educação de Belas', type: 'MUNICIPAL' as const, parentId: luandaProvince.id },
		{ name: 'Repartição Municipal de Educação de Viana', type: 'MUNICIPAL' as const, parentId: luandaProvince.id },
		{ name: 'Repartição Municipal de Educação de Cacuaco', type: 'MUNICIPAL' as const, parentId: luandaProvince.id },
	];

	const createdMunicipalities = [];
	for (const mun of municipalities) {
		const existing = await prisma.institution.findFirst({
			where: { name: mun.name, type: 'MUNICIPAL' },
		});

		if (!existing) {
			const created = await prisma.institution.create({
				data: mun,
			});
			createdMunicipalities.push(created);
			console.log(`✅ Municipal Institution created: ${created.name}`);
		} else {
			createdMunicipalities.push(existing);
			console.log(`ℹ️ Municipal Institution already exists: ${existing.name}`);
		}
	}

	// 7. Create Municipal User (Belas)
	console.log('Creating Municipal User...');
	const municipalUserEmail = 'municipio.belas@med.gov.ao';
	const existingMunicipalUser = await prisma.user.findUnique({
		where: { email: municipalUserEmail },
	});

	if (!existingMunicipalUser) {
		const hashedPassword = await bcrypt.hash('Malungo@123', 10);
		const user = await prisma.user.create({
			data: {
				name: 'Diretor Municipal Belas',
				email: municipalUserEmail,
				password: hashedPassword,
				active: true,
				institutionId: createdMunicipalities[0].id, // Belas
			},
		});
		console.log(`✅ Municipal User created: ${user.name} (${user.email})`);
		console.log(`🔑 Password: 123456`);
	} else {
		console.log(`ℹ️ Municipal User already exists: ${existingMunicipalUser.email}`);
	}

	// 8. Create School Institutions
	console.log('Creating School Institutions...');
	const belasMunicipality = createdMunicipalities[0]; // Belas
	const schools = [
		{ name: 'Escola Primária Nº 1045 - Patriota', type: 'SCHOOL' as const, parentId: belasMunicipality.id },
		{ name: 'Escola Primária Nº 1046 - Futungo', type: 'SCHOOL' as const, parentId: belasMunicipality.id },
		{ name: 'Instituto Médio Politécnico de Belas', type: 'SCHOOL' as const, parentId: belasMunicipality.id },
	];

	const createdSchools = [];
	for (const school of schools) {
		const existing = await prisma.institution.findFirst({
			where: { name: school.name, type: 'SCHOOL' },
		});

		if (!existing) {
			const created = await prisma.institution.create({
				data: school,
			});
			createdSchools.push(created);
			console.log(`✅ School Institution created: ${created.name}`);
		} else {
			createdSchools.push(existing);
			console.log(`ℹ️ School Institution already exists: ${existing.name}`);
		}
	}

	// 8.1 Create School User (Patriota)
	console.log('Creating School User...');
	const schoolUserEmail = 'escola.patriota@med.gov.ao';
	const existingSchoolUser = await prisma.user.findUnique({
		where: { email: schoolUserEmail },
	});

	if (!existingSchoolUser) {
		const hashedPassword = await bcrypt.hash('Malungo@123', 10);
		const patriotaSchool = createdSchools[0]; // Escola Primária Nº 1045 - Patriota
		const user = await prisma.user.create({
			data: {
				name: 'Diretor Escola Patriota',
				email: schoolUserEmail,
				password: hashedPassword,
				active: true,
				institutionId: patriotaSchool.id,
			},
		});
		console.log(`✅ School User created: ${user.name} (${user.email})`);
		console.log(`🔑 Password: 123456`);
	} else {
		console.log(`ℹ️ School User already exists: ${existingSchoolUser.email}`);
	}

	console.log('🌱 Seed finished.');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
