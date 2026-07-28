
import { useQuery } from '@tanstack/react-query';
import { provinceDashboardService } from '../../services/province/dashboard.service';

export const provinceDashboardKeys = {
    all: ['province-dashboard'] as const,
    stats: () => [...provinceDashboardKeys.all, 'stats'] as const,
};

export function useProvinceDashboard() {
    return useQuery({
        queryKey: provinceDashboardKeys.stats(),
        queryFn: () => provinceDashboardService.getDashboardData(),
    });
}
