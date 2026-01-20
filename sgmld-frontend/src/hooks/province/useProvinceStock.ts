import { useQuery } from '@tanstack/react-query';
import { provinceStockService } from '../../services/province/stock.service';

export const provinceStockKeys = {
    all: ['province-stock'] as const,
    list: () => [...provinceStockKeys.all, 'list'] as const,
    history: () => [...provinceStockKeys.all, 'history'] as const,
    receivedLots: () => [...provinceStockKeys.all, 'received-lots'] as const,
};

export function useProvinceStock() {
    const stockQuery = useQuery({
        queryKey: provinceStockKeys.list(),
        queryFn: () => provinceStockService.listStock(),
    });

    const historyQuery = useQuery({
        queryKey: provinceStockKeys.history(),
        queryFn: () => provinceStockService.getStockHistory(),
    });

    const receivedLotsQuery = useQuery({
        queryKey: provinceStockKeys.receivedLots(),
        queryFn: () => provinceStockService.getReceivedLots(),
    });

    return {
        stock: stockQuery.data || [],
        stockHistory: historyQuery.data || [],
        receivedLots: receivedLotsQuery.data || [],
        isLoading: stockQuery.isLoading || historyQuery.isLoading || receivedLotsQuery.isLoading,
        isError: stockQuery.isError || historyQuery.isError || receivedLotsQuery.isError
    };
}
