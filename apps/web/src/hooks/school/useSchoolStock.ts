import { useQuery } from '@tanstack/react-query';
import { schoolStockService } from '../../services/school/stock.service';

// Query keys
export const schoolStockKeys = {
	all: ['school-stocks'] as const,
	lists: () => [...schoolStockKeys.all, 'list'] as const,
	list: (search?: string) => [...schoolStockKeys.lists(), search] as const,
	summary: () => [...schoolStockKeys.all, 'summary'] as const,
};

// Hook to list school stock
export const useSchoolStock = (search?: string) => {
	return useQuery({
		queryKey: schoolStockKeys.list(search),
		queryFn: () => schoolStockService.listStock(search),
	});
};

// Hook to get stock summary
export const useSchoolStockSummary = () => {
	return useQuery({
		queryKey: schoolStockKeys.summary(),
		queryFn: () => schoolStockService.getStockSummary(),
	});
};
