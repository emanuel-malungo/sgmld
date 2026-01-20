import { prisma } from '../../utils/prisma.utils';

interface ListStockFilters {
	search?: string;
}

export class SchoolStockService {
	/**
	 * List stock for a specific school
	 * Following business rule 8.2: Stock is read-only and only shows confirmed quantities
	 */
	async listStock(schoolId: string, filters?: ListStockFilters) {
		// Validate that the institution is a school
		const school = await prisma.institution.findUnique({
			where: { id: schoolId }
		});

		if (!school) {
			throw new Error('Escola não encontrada.');
		}

		if (school.type !== 'SCHOOL') {
			throw new Error('Apenas escolas podem acessar este recurso.');
		}

		// Build filter
		const where: any = {
			institutionId: schoolId
		};

		if (filters?.search) {
			const searchLower = filters.search.toLowerCase();
			where.OR = [
				{ discipline: { name: { contains: searchLower, mode: 'insensitive' } } },
				{ schoolClass: { name: { contains: searchLower, mode: 'insensitive' } } }
			];
		}

		const stocks = await prisma.stock.findMany({
			where,
			include: {
				discipline: true,
				schoolClass: true
			},
			orderBy: [
				{ discipline: { name: 'asc' } },
				{ schoolClass: { name: 'asc' } }
			]
		});

		return stocks;
	}

	/**
	 * Get stock summary statistics for a school
	 */
	async getStockSummary(schoolId: string) {
		const stocks = await prisma.stock.findMany({
			where: { institutionId: schoolId }
		});

		const totalItems = stocks.length;
		const totalQuantity = stocks.reduce((sum, stock) => sum + stock.quantity, 0);
		const lowStockItems = stocks.filter(stock => stock.quantity <= 10).length;

		return {
			totalItems,
			totalQuantity,
			lowStockItems
		};
	}
}
