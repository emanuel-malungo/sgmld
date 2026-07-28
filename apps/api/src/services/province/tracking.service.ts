import { prisma } from '../../utils/prisma.utils';

export class ProvinceTrackingService {

    async listTracking(institutionId: string) {
        // Track movements where this institution is Origin or Destination
        const movements = await prisma.movement.findMany({
            where: {
                OR: [
                    { originId: institutionId },
                    { destinationId: institutionId }
                ]
            },
            include: {
                lot: {
                    include: {
                        discipline: true,
                        schoolClass: true
                    }
                },
                origin: { select: { name: true } },
                destination: { select: { name: true } },
                alerts: true
            },
            orderBy: { departureDate: 'desc' },
            take: 50
        });

        return movements.map(mov => {
            const updates = [];
            // Add initial update
            updates.push({
                time: mov.departureDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                message: `Saiu de ${mov.origin.name}`
            });

            // Add alerts as updates
            if (mov.alerts && mov.alerts.length > 0) {
                mov.alerts.forEach(alert => {
                    updates.push({
                        time: alert.createdAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                        message: `Alerta: ${alert.message}`
                    });
                });
            }

            // Determine current location logic (Mock/Heuristic)
            let currentLocation = 'Em Trânsito';
            if (mov.status === 'DELIVERED') {
                currentLocation = mov.destination.name;
                updates.push({
                    time: mov.arrivalDate?.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) || '-',
                    message: `Chegou em ${mov.destination.name}`
                });
            } else if (mov.status === 'DELAYED') {
                currentLocation = 'Atrasado em rota';
            }

            // Find active alert if any
            const activeAlert = mov.alerts?.find(a => !a.resolved)?.message;

            return {
                id: mov.code, // Frontend uses code as ID usually
                lotId: mov.lot.code,
                origin: mov.origin.name,
                destination: mov.destination.name,
                departureDate: mov.departureDate.toLocaleDateString('pt-BR') + ' - ' + mov.departureDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                estimatedArrival: mov.expectedArrival.toLocaleDateString('pt-BR') + ' - ' + mov.expectedArrival.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                realArrival: mov.arrivalDate ? mov.arrivalDate.toLocaleDateString('pt-BR') : null,
                status: mov.status.toLowerCase(),
                currentLocation: currentLocation,
                alert: activeAlert || null,
                updates: updates.sort((a, b) => a.time.localeCompare(b.time)),
                // Informações de transporte
                driverName: mov.driverName,
                vehicleModel: mov.vehicleModel,
                vehiclePlate: mov.vehiclePlate
            };
        });
    }
}
