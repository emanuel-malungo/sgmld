import { prisma } from '../../utils/prisma.utils';
import { safeGet, safeSet, safeDel, safeKeys, safeSetex } from '../../utils/redis';
import { CatalogStatus, Prisma } from '@prisma/client';

interface CreateDisciplineInput {
	name: string;
	code?: string;
}

interface UpdateDisciplineInput {
	name?: string;
	code?: string;
	status?: CatalogStatus;
}

interface ListDisciplinesOptions {
	page?: number;
	limit?: number;
	status?: CatalogStatus;
	search?: string;
}

interface CreateSchoolClassInput {
	name: string;
}

interface UpdateSchoolClassInput {
	name?: string;
	status?: CatalogStatus;
}

interface ListSchoolClassesOptions {
	page?: number;
	limit?: number;
	status?: CatalogStatus;
	search?: string;
}

export class CatalogService {
	private cachePrefix = 'catalog:';
	private cacheTTL = 3600; // 1 hora

	/**
	 * =============================
	 * DISCIPLINAS
	 * =============================
	 */

	/**
	 * Criar nova disciplina
	 */
	async createDiscipline(data: CreateDisciplineInput) {
		// Verificar se já existe
		const existing = await prisma.discipline.findUnique({
			where: { name: data.name }
		});

		if (existing) {
			throw new Error('Já existe uma disciplina com este nome.');
		}

		// Verificar código se fornecido
		if (data.code) {
			const existingCode = await prisma.discipline.findUnique({
				where: { code: data.code }
			});

			if (existingCode) {
				throw new Error('Já existe uma disciplina com este código.');
			}
		}

		const discipline = await prisma.discipline.create({
			data: {
				name: data.name,
				code: data.code,
				status: 'ACTIVE'
			}
		});

		await this.clearDisciplinesCache();

		return discipline;
	}

	/**
	 * Listar disciplinas
	 */
	async listDisciplines(options: ListDisciplinesOptions = {}) {
		const {
			page = 1,
			limit = 10,
			status,
			search
		} = options;

		const skip = (page - 1) * limit;

		const where: Prisma.DisciplineWhereInput = {};

		if (status) {
			where.status = status;
		}

		if (search) {
			where.OR = [
				{
					name: {
						contains: search
					}
				},
				{
					code: {
						contains: search
					}
				}
			];
		}

		const [disciplines, total] = await Promise.all([
			prisma.discipline.findMany({
				where,
				skip,
				take: limit,
				orderBy: {
					name: 'asc'
				}
			}),
			prisma.discipline.count({ where })
		]);

		return {
			data: disciplines,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Obter todas as disciplinas ativas (sem paginação)
	 */
	async getAllActiveDisciplines() {
		const cacheKey = `${this.cachePrefix}disciplines:active`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		const disciplines = await prisma.discipline.findMany({
			where: {
				status: 'ACTIVE'
			},
			orderBy: {
				name: 'asc'
			}
		});

		await safeSet(cacheKey, JSON.stringify(disciplines), 'EX', this.cacheTTL);

		return disciplines;
	}

	/**
	 * Obter disciplina por ID
	 */
	async getDisciplineById(id: string) {
		const discipline = await prisma.discipline.findUnique({
			where: { id }
		});

		if (!discipline) {
			throw new Error('Disciplina não encontrada.');
		}

		return discipline;
	}

	/**
	 * Atualizar disciplina
	 */
	async updateDiscipline(id: string, data: UpdateDisciplineInput) {
		// Verificar se existe
		const existing = await this.getDisciplineById(id);

		// Verificar nome duplicado
		if (data.name && data.name !== existing.name) {
			const duplicate = await prisma.discipline.findUnique({
				where: { name: data.name }
			});

			if (duplicate) {
				throw new Error('Já existe uma disciplina com este nome.');
			}
		}

		// Verificar código duplicado
		if (data.code && data.code !== existing.code) {
			const duplicateCode = await prisma.discipline.findUnique({
				where: { code: data.code }
			});

			if (duplicateCode) {
				throw new Error('Já existe uma disciplina com este código.');
			}
		}

		const discipline = await prisma.discipline.update({
			where: { id },
			data
		});

		await this.clearDisciplinesCache();

		return discipline;
	}

	/**
	 * Alternar status da disciplina
	 */
	async toggleDisciplineStatus(id: string) {
		const discipline = await this.getDisciplineById(id);

		const newStatus = discipline.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

		const updated = await prisma.discipline.update({
			where: { id },
			data: {
				status: newStatus
			}
		});

		await this.clearDisciplinesCache();

		return updated;
	}

	/**
	 * =============================
	 * CLASSES
	 * =============================
	 */

	/**
	 * Criar nova classe
	 */
	async createSchoolClass(data: CreateSchoolClassInput) {
		// Verificar se já existe
		const existing = await prisma.schoolClass.findUnique({
			where: { name: data.name }
		});

		if (existing) {
			throw new Error('Já existe uma classe com este nome.');
		}

		const schoolClass = await prisma.schoolClass.create({
			data: {
				name: data.name,
				status: 'ACTIVE'
			}
		});

		await this.clearClassesCache();

		return schoolClass;
	}

	/**
	 * Listar classes
	 */
	async listSchoolClasses(options: ListSchoolClassesOptions = {}) {
		const {
			page = 1,
			limit = 10,
			status,
			search
		} = options;

		const skip = (page - 1) * limit;

		const where: Prisma.SchoolClassWhereInput = {};

		if (status) {
			where.status = status;
		}

		if (search) {
			where.name = {
				contains: search
			};
		}

		const [classes, total] = await Promise.all([
			prisma.schoolClass.findMany({
				where,
				skip,
				take: limit,
				orderBy: {
					name: 'asc'
				}
			}),
			prisma.schoolClass.count({ where })
		]);

		return {
			data: classes,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}

	/**
	 * Obter todas as classes ativas (sem paginação)
	 */
	async getAllActiveSchoolClasses() {
		const cacheKey = `${this.cachePrefix}classes:active`;
		const cached = await safeGet(cacheKey);

		if (cached) {
			return JSON.parse(cached);
		}

		const classes = await prisma.schoolClass.findMany({
			where: {
				status: 'ACTIVE'
			},
			orderBy: {
				name: 'asc'
			}
		});

		await safeSet(cacheKey, JSON.stringify(classes), 'EX', this.cacheTTL);

		return classes;
	}

	/**
	 * Obter classe por ID
	 */
	async getSchoolClassById(id: string) {
		const schoolClass = await prisma.schoolClass.findUnique({
			where: { id }
		});

		if (!schoolClass) {
			throw new Error('Classe não encontrada.');
		}

		return schoolClass;
	}

	/**
	 * Atualizar classe
	 */
	async updateSchoolClass(id: string, data: UpdateSchoolClassInput) {
		// Verificar se existe
		const existing = await this.getSchoolClassById(id);

		// Verificar nome duplicado
		if (data.name && data.name !== existing.name) {
			const duplicate = await prisma.schoolClass.findUnique({
				where: { name: data.name }
			});

			if (duplicate) {
				throw new Error('Já existe uma classe com este nome.');
			}
		}

		const schoolClass = await prisma.schoolClass.update({
			where: { id },
			data
		});

		await this.clearClassesCache();

		return schoolClass;
	}

	/**
	 * Alternar status da classe
	 */
	async toggleSchoolClassStatus(id: string) {
		const schoolClass = await this.getSchoolClassById(id);

		const newStatus = schoolClass.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

		const updated = await prisma.schoolClass.update({
			where: { id },
			data: {
				status: newStatus
			}
		});

		await this.clearClassesCache();

		return updated;
	}

	/**
	 * Limpar cache
	 */
	private async clearDisciplinesCache() {
		const keys = await safeKeys(`${this.cachePrefix}disciplines:*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}

	private async clearClassesCache() {
		const keys = await safeKeys(`${this.cachePrefix}classes:*`);
		if (keys.length > 0) {
			await safeDel(...keys);
		}
	}
}

export const catalogService = new CatalogService();
