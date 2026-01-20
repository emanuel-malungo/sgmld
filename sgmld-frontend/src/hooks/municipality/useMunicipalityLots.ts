import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MunicipalityLotService } from '../../services/municipality/lot.service';
import { toast } from 'react-hot-toast';

export const useMunicipalityLots = () => {
	const fetchReceived = useQuery({
		queryKey: ['municipality-lots', 'received'],
		queryFn: () => MunicipalityLotService.getLots('received')
	});

	const fetchSent = useQuery({
		queryKey: ['municipality-lots', 'sent'],
		queryFn: () => MunicipalityLotService.getLots('sent')
	});

	return {
		receivedLots: fetchReceived.data,
		sentLots: fetchSent.data,
		isLoading: fetchReceived.isLoading || fetchSent.isLoading
	};
};

export const useSendLotToSchool = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: MunicipalityLotService.sendToSchool,
		onSuccess: () => {
			toast.success('Lote enviado para escola com sucesso!');
			queryClient.invalidateQueries({ queryKey: ['municipality-lots'] });
		},
		onError: (error: any) => {
			toast.error(error.response?.data?.message || 'Erro ao enviar lote');
		}
	});
};
