import { useQuery } from '@tanstack/react-query';
import { provinceTrackingService } from '../../services/province/tracking.service';

export const provinceTrackingKeys = {
    all: ['province-tracking'] as const,
    list: () => [...provinceTrackingKeys.all, 'list'] as const,
};

export function useProvinceTracking() {
    return useQuery({
        queryKey: provinceTrackingKeys.list(),
        queryFn: () => provinceTrackingService.listTracking(),
    });
}
