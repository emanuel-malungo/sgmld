export interface StockWithRelations {
	id: string;
	institutionId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	institution: {
		id: string;
		name: string;
		type: string;
	};
	discipline: {
		id: string;
		name: string;
	};
	schoolClass: {
		id: string;
		name: string;
	};
	createdAt: Date;
	updatedAt: Date;
}

export interface StockHistoryItem {
	id: string;
	stockId: string;
	action: 'ENTRY' | 'EXIT' | 'ADJUSTMENT';
	quantity: number;
	origin: string;
	responsible: string;
	description: string;
	relatedId: string | null;
	createdAt: Date;
	stock?: {
		discipline: {
			name: string;
		};
		schoolClass: {
			name: string;
		};
	};
}

export interface StockStatistics {
	totalInstitutions: number;
	totalItems: number;
	totalQuantity: number;
	byInstitutionType: {
		ministry: number;
		provincial: number;
		municipal: number;
		school: number;
	};
}
