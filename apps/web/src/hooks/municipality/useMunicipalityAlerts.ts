import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MunicipalityAlertService } from '../../services/municipality/alert.service';

export const useMunicipalityAlerts = () => {
	const queryClient = useQueryClient();

	const { data: alerts, isLoading, error } = useQuery({
		queryKey: ['municipality-alerts'],
		queryFn: MunicipalityAlertService.getAlerts
	});

	const resolveAlert = useMutation({
		mutationFn: MunicipalityAlertService.resolveAlert,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['municipality-alerts'] });
		}
	});

	return { alerts, isLoading, error, resolveAlert };
};
