
import { useQuery } from '@tanstack/react-query';
import { provinceAlertService } from '../../services/province/alert.service';

export const provinceAlertKeys = {
    all: ['province-alerts'] as const,
    list: () => [...provinceAlertKeys.all, 'list'] as const,
};

export function useProvinceAlerts() {
    return useQuery({
        queryKey: provinceAlertKeys.list(),
        queryFn: () => provinceAlertService.listAlerts(),
    });
}
