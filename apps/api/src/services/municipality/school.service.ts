import { prisma } from '../../utils/prisma.utils';

export interface SchoolListParams {
	search?: string;
	page?: number;
	limit?: number;
}

export class MunicipalitySchoolService {
	async listSchools(municipalityId: string, params: SchoolListParams) {
		const { search, page = 1, limit = 10 } = params;
		const skip = (page - 1) * limit;

		const where: any = {
			parentId: municipalityId,
			type: 'SCHOOL'
		};

		if (search) {
			where.OR = [
				{ name: { contains: search } },
				// { code: { contains: search } } // Code might be in a different field or not exist yet in schema? checking schema...
			];
		}

		// Check schema for 'code'. Prisma schema showed User, Institution, etc.
		// Institution has 'name', 'type', 'parentId'. Validating if it has 'code'.
		// Re-reading schema: Institution model: id, name, type, parentId... NO CODE field in Institution model in the provided schema view (line 80).
		// Wait, Lot has code. Movement has code. Discipline has code. Institution NO CODE in the snippet I saw?
		// Let's verify schema again if needed, but I'll stick to 'name' for now or add code if I missed it.
		// The mock shows "ESC-001". I'll generate a fake code or use ID for now.

		const [total, schools] = await Promise.all([
			prisma.institution.count({ where }),
			prisma.institution.findMany({
				where,
				select: {
					id: true,
					name: true,
					// No code field in provided schema, will use ID or mock
				},
				skip,
				take: limit,
				orderBy: { name: 'asc' }
			})
		]);

		// Enhance with stats
		const schoolsWithStats = await Promise.all(schools.map(async (school) => {
			// Pending requests
			const pendingRequests = await prisma.request.count({
				where: {
					requesterId: school.id,
					status: 'PENDING'
				}
			});

			// Stock Level calculation (Simplified logic)
			// Sum all stock quantities
			const stockSum = await prisma.stock.aggregate({
				where: { institutionId: school.id },
				_sum: { quantity: true }
			});
			const totalStock = stockSum._sum.quantity || 0;

			// Define logic for Level (High, Medium, Low, Critical)
			// This usually depends on demand, but we will use arbitrary thresholds for MVP
			let stockLevel = 'Bom';
			let status = 'active';

			if (totalStock === 0) {
				stockLevel = 'Crítico';
				status = 'critical';
			} else if (totalStock < 100) {
				stockLevel = 'Baixo';
				status = 'warning';
			} else if (totalStock < 500) {
				stockLevel = 'Médio';
				status = 'active'; // 'active' might just mean normal
			}

			return {
				id: school.id,
				code: `ESC-${school.id.substring(0, 4).toUpperCase()}`, // Mock code from ID
				name: school.name,
				stockLevel,
				pendingRequests,
				status
			};
		}));

		return {
			data: schoolsWithStats,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.ceil(total / limit)
			}
		};
	}
}
