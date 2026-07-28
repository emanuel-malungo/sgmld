import { useQuery } from '@tanstack/react-query';
import { ministryReportService } from '../../services/ministry/report.service';

export const useMinistryReports = () => {
	const operationalMetrics = useQuery({
		queryKey: ['ministry', 'reports', 'operational-metrics'],
		queryFn: () => ministryReportService.getOperationalMetrics(),
		staleTime: 1000 * 60 * 5, // 5 minutes
	});

	const recentMovements = useQuery({
		queryKey: ['ministry', 'reports', 'recent-movements'],
		queryFn: () => ministryReportService.getRecentMovements(10),
		staleTime: 1000 * 60 * 5,
	});

	const regionalDistribution = useQuery({
		queryKey: ['ministry', 'reports', 'regional-distribution'],
		queryFn: () => ministryReportService.getRegionalDistribution(),
		staleTime: 1000 * 60 * 10, // 10 minutes
	});

	const deficitByRegion = useQuery({
		queryKey: ['ministry', 'reports', 'deficit-by-region'],
		queryFn: () => ministryReportService.getDeficitByRegion(),
		staleTime: 1000 * 60 * 10,
	});

	const logisticsMetrics = useQuery({
		queryKey: ['ministry', 'reports', 'logistics-metrics'],
		queryFn: () => ministryReportService.getLogisticsMetrics(),
		staleTime: 1000 * 60 * 10,
	});

	return {
		operationalMetrics: operationalMetrics.data,
		recentMovements: recentMovements.data,
		regionalDistribution: regionalDistribution.data,
		deficitByRegion: deficitByRegion.data,
		logisticsMetrics: logisticsMetrics.data,
		isLoading: operationalMetrics.isLoading || recentMovements.isLoading || regionalDistribution.isLoading || deficitByRegion.isLoading || logisticsMetrics.isLoading,
		isError: operationalMetrics.isError || recentMovements.isError || regionalDistribution.isError || deficitByRegion.isError || logisticsMetrics.isError,
		refetchAll: () => {
			operationalMetrics.refetch();
			recentMovements.refetch();
			regionalDistribution.refetch();
			deficitByRegion.refetch();
			logisticsMetrics.refetch();
		}
	};
};
