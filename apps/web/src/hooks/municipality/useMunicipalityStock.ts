import { useQuery } from '@tanstack/react-query';
import { municipalityStockService } from '../../services/municipality/stock.service';

export const useMunicipalityStock = () => {
	const stockQuery = useQuery({
		queryKey: ['municipality-stock'],
		queryFn: () => municipalityStockService.getStock()
	});

	const historyQuery = useQuery({
		queryKey: ['municipality-stock-history'],
		queryFn: () => municipalityStockService.getStockHistory(50)
	});

	const receivedLotsQuery = useQuery({
		queryKey: ['municipality-received-lots'],
		queryFn: () => municipalityStockService.getReceivedLots()
	});

	return {
		stock: stockQuery.data || [],
		stockHistory: historyQuery.data || [],
		receivedLots: receivedLotsQuery.data || [],
		isLoading: stockQuery.isLoading || historyQuery.isLoading || receivedLotsQuery.isLoading,
		isError: stockQuery.isError || historyQuery.isError || receivedLotsQuery.isError
	};
};
