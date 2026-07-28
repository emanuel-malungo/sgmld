import { useQuery } from '@tanstack/react-query';
import { schoolTrackingService } from '../../services/school/tracking.service';

// ==================================
// QUERY KEYS
// ==================================

export const schoolTrackingKeys = {
	all: ['school-tracking'] as const,
	lists: () => [...schoolTrackingKeys.all, 'list'] as const,
	list: () => [...schoolTrackingKeys.lists()] as const,
	details: () => [...schoolTrackingKeys.all, 'detail'] as const,
	detail: (id: string) => [...schoolTrackingKeys.details(), id] as const,
};

// ==================================
// HOOKS
// ==================================

/**
 * Hook to list movements for the school
 */
export const useSchoolMovements = () => {
	return useQuery({
		queryKey: schoolTrackingKeys.list(),
		queryFn: () => schoolTrackingService.listMovements(),
	});
};

/**
 * Hook to get movement detail
 */
export const useSchoolMovementDetail = (movementId: string) => {
	return useQuery({
		queryKey: schoolTrackingKeys.detail(movementId),
		queryFn: () => schoolTrackingService.getMovementDetail(movementId),
		enabled: !!movementId, // Only fetch if movementId is provided
	});
};
