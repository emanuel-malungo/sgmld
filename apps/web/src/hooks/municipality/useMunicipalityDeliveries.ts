import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MunicipalityDeliveryService } from '../../services/municipality/delivery.service';

export const useMunicipalityDeliveries = () => {
	const queryClient = useQueryClient();

	const fetchPending = useQuery({
		queryKey: ['municipality-deliveries', 'pending'],
		queryFn: () => MunicipalityDeliveryService.getDeliveries('pending')
	});

	const fetchHistory = useQuery({
		queryKey: ['municipality-deliveries', 'history'],
		queryFn: () => MunicipalityDeliveryService.getDeliveries('history')
	});

	const confirmDelivery = useMutation({
		mutationFn: MunicipalityDeliveryService.confirmDelivery,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['municipality-deliveries'] });
		}
	});

	return {
		pendingDeliveries: fetchPending.data,
		historyDeliveries: fetchHistory.data,
		isLoading: fetchPending.isLoading || fetchHistory.isLoading,
		confirmDelivery
	};
};
