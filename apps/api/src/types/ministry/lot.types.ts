export interface LotHistory {
	date: string;
	action: string;
	description: string;
	type: 'system' | 'transport' | 'success' | 'error';
}

// Interface para localização de lote
export interface LotDistribution {
	institutionId: string;
	institutionName: string;
	institutionType: string;
	quantity: number;
}

// Interface para estatísticas de distribuição completa
export interface LotDistributionStats {
	totalQuantity: number;
	distributed: number;
	inTransit: number;
	locations: LotDistribution[];
}

export interface LotWithRelations {
	id: string;
	code: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	originId: string;
	// Removido: destinationId (agora é por movimento, não por lote)
	status: 'AVAILABLE' | 'PENDING' | 'DISTRIBUTED' | 'EXHAUSTED';
	discipline: {
		id: string;
		name: string;
	};
	schoolClass: {
		id: string;
		name: string;
	};
	origin: {
		id: string;
		name: string;
	};
	// Removido: destination (agora usa distribution para ver onde o lote está)
	distribution?: LotDistributionStats;
	history?: LotHistory[];
	createdAt: Date;
}

export interface BatchLotResult {
	success: boolean;
	created: number;
	lots: LotWithRelations[];
}
