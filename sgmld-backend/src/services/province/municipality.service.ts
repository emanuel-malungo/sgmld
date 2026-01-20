import { prisma } from '../../utils/prisma.utils';

export class ProvinceMunicipalityService {

    async listMunicipalities(provinceId: string) {
        // 1. Get all municipalities of the province
        const municipalities = await prisma.institution.findMany({
            where: {
                parentId: provinceId,
                type: 'MUNICIPAL'
            },
            select: {
                id: true,
                name: true
            }
        });

        const results = [];

        for (const mun of municipalities) {
            // 2. Count Schools
            const schoolsCount = await prisma.institution.count({
                where: { parentId: mun.id, type: 'SCHOOL' }
            });

            // 3. Count Pending Requests from this Municipality
            // Note: Requests are made by Municipality or Schools?
            // "Requests (Solicitações) 7.1 Apenas Escolas podem criar pedidos... 7.2 Fluxo: Escola -> Município"
            // "Município -> Província (se não tiver stock)"
            // So Province sees requests FROM Municipality (requesting stock for itself to distribute to schools).
            // So we count requests where requesterId is the Municipality.
            const pendingRequests = await prisma.request.count({
                where: {
                    requesterId: mun.id,
                    status: 'PENDING'
                }
            });

            // 4. Determine Stock Status
            // Fetch all stock for this municipality
            const stocks = await prisma.stock.findMany({
                where: { institutionId: mun.id }
            });

            let stockStatus = 'Bom';
            if (stocks.length > 0) {
                const totalItems = stocks.length;
                let lowOrOutCount = 0;

                // Heuristic thresholds
                const LOW_THRESHOLD = 100;

                for (const s of stocks) {
                    if (s.quantity <= LOW_THRESHOLD) {
                        lowOrOutCount++;
                    }
                }

                const ratio = lowOrOutCount / totalItems;
                if (ratio > 0.5) {
                    stockStatus = 'Crítico';
                } else if (ratio > 0.2) {
                    stockStatus = 'Médio';
                }
            } else {
                // No stock records might mean "Critical" or just "Empty/New"
                // Let's assume Critical if it has schools but no stock?
                // Or just 'Sem Informação'? UI expects "Bom", "Médio", "Crítico".
                // If 0 stock items, let's say "Crítico" as they have nothing.
                stockStatus = 'Crítico';
            }

            results.push({
                id: mun.id,
                name: mun.name,
                schools: schoolsCount,
                stockStatus: stockStatus,
                pendingRequests: pendingRequests
            });
        }

        return results;
    }
}
