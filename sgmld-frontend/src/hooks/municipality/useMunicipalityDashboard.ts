import { useQuery } from '@tanstack/react-query';
import { MunicipalityDashboardService } from '../../services/municipality/dashboard.service';

export const useMunicipalityDashboard = () => {
	const { data: stats, isLoading, error } = useQuery({
		queryKey: ['municipality-dashboard-stats'],
		queryFn: MunicipalityDashboardService.getStats
	});

	return { stats, isLoading, error };
};
