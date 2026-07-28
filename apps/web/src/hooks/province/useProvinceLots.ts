import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { provinceLotService } from '../../services/province/lot.service';
import toast from 'react-hot-toast';

export const provinceLotKeys = {
    all: ['province-lots'] as const,
    list: (params?: { page?: number; limit?: number; search?: string }) => 
        [...provinceLotKeys.all, 'list', params] as const,
    received: () => [...provinceLotKeys.all, 'received'] as const,
    sent: () => [...provinceLotKeys.all, 'sent'] as const,
};

interface UseProvinceLotsParms {
    page?: number;
    limit?: number;
    search?: string;
}

export function useProvinceLots(params: UseProvinceLotsParms = {}) {
    return useQuery({
        queryKey: provinceLotKeys.list(params),
        queryFn: () => provinceLotService.list(params),
        staleTime: 0, // Dados sempre são considerados obsoletos
        gcTime: 0, // Não manter cache após desmontagem
    });
}

export function useProvinceReceivedLots() {
    return useQuery({
        queryKey: provinceLotKeys.received(),
        queryFn: () => provinceLotService.listReceived(),
    });
}

export function useProvinceSentLots() {
    return useQuery({
        queryKey: provinceLotKeys.sent(),
        queryFn: () => provinceLotService.listSent(),
    });
}

export function useSendLotToMunicipality() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: { 
            lotId: string; 
            municipalityId: string; 
            quantity: number;
            departureDate: Date;
            expectedArrival: Date;
            driverName?: string;
            vehicleModel?: string;
            vehiclePlate?: string;
        }) =>
            provinceLotService.sendToMunicipality(payload),
        onSuccess: () => {
            toast.success('Lote enviado para o município com sucesso!');
            // Invalidar todas as queries de lotes
            queryClient.invalidateQueries({ queryKey: provinceLotKeys.all });
            // Forçar refetch imediato
            queryClient.refetchQueries({ queryKey: provinceLotKeys.all });
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Erro ao enviar lote para o município');
        },
    });
}
