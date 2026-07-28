export interface ProvinceProfile {
    id: string;
    name: string;
    email: string;
    institution: {
        id: string;
        name: string;
        type: string;
    };
}

export interface ProvinceRequest {
    id: string;
    municipality: string;
    date: string;
    items: string;
    status: 'pending' | 'accepted' | 'denied' | 'escalated' | 'completed';
    availability: 'available' | 'low' | 'unavailable' | '-';
    origin: 'incoming' | 'outgoing';
}

export interface ProvinceLot {
    id: string;
    code: string;
    date: string;
    quantity: number;
    items: string;
    status: string;
    discipline?: {
        id: string;
        name: string;
    };
    schoolClass?: {
        id: string;
        name: string;
    };
    // Nova estrutura: distribuição do lote por instituição
    distribution?: {
        institutionId: string;
        institutionName: string;
        quantity: number;
    }[];
    // Removido: origin e destination (agora usa distribution)
}

export interface ProvinceStock {
    id: string;
    item: string;
    class: string;
    quantity: number;
    status: 'available' | 'low' | 'out_of_stock';
    lastReceived: string;
}

export interface ProvinceDelivery {
    id: string; // Movement ID
    code: string;
    origin: string;
    dateSent: string;
    dateArrival: string;
    items: string;
    status: 'in_transit' | 'delivered' | 'pending_confirmation';
    observations?: string | null;
}

export interface ProvinceTrackingUpdate {
    time: string;
    message: string;
}

export interface ProvinceTracking {
    id: string;
    lotId: string;
    origin: string;
    destination: string;
    departureDate: string;
    estimatedArrival: string;
    realArrival: string | null;
    status: 'in_transit' | 'delayed' | 'delivered';
    currentLocation: string;
    alert: string | null;
    updates: ProvinceTrackingUpdate[];
    driverName?: string | null;
    vehicleModel?: string | null;
    vehiclePlate?: string | null;
}

export interface ProvinceMunicipality {
    id: string;
    name: string;
    schools: number;
    stockStatus: 'Bom' | 'Médio' | 'Crítico';
    pendingRequests: number;
}

export interface ProvinceAlert {
    id: string;
    type: 'critical' | 'warning' | 'info';
    category: string;
    title: string;
    description: string;
    date: string;
    action: string;
    link: string;
}
