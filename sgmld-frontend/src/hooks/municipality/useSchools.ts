import { useQuery } from '@tanstack/react-query';
import { MunicipalitySchoolService } from '../../services/municipality/school.service';
import { useState } from 'react';

export const useSchools = () => {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const limit = 10;

	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ['municipality-schools', page, search],
		queryFn: () => MunicipalitySchoolService.listSchools(page, limit, search),
	});

	return {
		schools: data?.data || [],
		pagination: data?.pagination,
		isLoading,
		error,
		page,
		setPage,
		search,
		setSearch,
		refetch
	};
};
