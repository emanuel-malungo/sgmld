import api from '../../utils/api.utils';

export interface MunicipalityDistribution {
    name: string;
    value: number;
    percentage: number;
}

export interface RequestStat {
    status: string;
    count: number;
    percentage: number;
}

export interface ReportSummary {
    totalMovements: number;
    fulfillmentRate: number;
    activeAlerts: number;
}

export interface ProvinceReportData {
    municipalityDistribution: MunicipalityDistribution[];
    requestStats: RequestStat[];
    summary: ReportSummary;
}

class ProvinceReportService {
    async getReportData(): Promise<ProvinceReportData> {
        const response = await api.get<{ data: ProvinceReportData }>('/api/province/reports');
        return response.data.data;
    }
}

export const provinceReportService = new ProvinceReportService();
