export interface MovementWithRelations {
	id: string;
	code: string;
	lotId: string;
	originId: string;
	destinationId: string;
	quantity: number; // Quantidade sendo movimentada (pode ser fração do lote)
	quantityReceived: number | null; // Quantidade efetivamente recebida (pode diferir)
	departureDate: Date;
	expectedArrival: Date;
	arrivalDate: Date | null;
	status: 'IN_TRANSIT' | 'DELIVERED' | 'DELAYED' | 'CANCELLED';
	confirmed: boolean;
	justification: string | null;
	driverName: string | null;
	vehicleModel: string | null;
	vehiclePlate: string | null;
	lot: {
		id: string;
		code: string;
		quantity: number;
		discipline: {
			id: string;
			name: string;
		};
		schoolClass: {
			id: string;
			name: string;
		};
	};
	origin: {
		id: string;
		name: string;
		type: string;
	};
	destination: {
		id: string;
		name: string;
		type: string;
	};
	alerts?: Array<{
		id: string;
		message: string;
		createdAt: Date;
	}>;
	createdAt: Date;
}

export interface MovementStatistics {
	total: number;
	byStatus: {
		inTransit: number;
		delivered: number;
		delayed: number;
		cancelled: number;
	};
}
