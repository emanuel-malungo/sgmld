import { useQuery } from '@tanstack/react-query';
import { provinceMunicipalityService } from '../../services/province/municipality.service';

export const provinceMunicipalityKeys = {
    all: ['province-municipalities'] as const,
    list: () => [...provinceMunicipalityKeys.all, 'list'] as const,
};

export function useProvinceMunicipalities() {
    return useQuery({
        queryKey: provinceMunicipalityKeys.list(),
        queryFn: () => provinceMunicipalityService.listMunicipalities(),
    });
}
