import { useQuery } from '@tanstack/react-query';
import { municipalityReportService } from '../../services/municipality/report.service';

export const municipalityReportKeys = {
	all: ['municipality-reports'] as const,
};

export function useMunicipalityReports() {
	return useQuery({
		queryKey: municipalityReportKeys.all,
		queryFn: () => municipalityReportService.getReports(),
	});
}
