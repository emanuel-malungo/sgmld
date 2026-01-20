import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogService } from '../../services/ministry/catalog.service';
import type {
	CatalogListParams,
	CreateDisciplineData,
	UpdateDisciplineData,
	CreateSchoolClassData,
	UpdateSchoolClassData,
} from '../../types/ministry/catalog.types';

// ==================================
// QUERY KEYS
// ==================================

export const catalogKeys = {
	all: ['catalogs'] as const,
	// Disciplines
	disciplines: () => [...catalogKeys.all, 'disciplines'] as const,
	disciplinesLists: () => [...catalogKeys.disciplines(), 'list'] as const,
	disciplineList: (params?: CatalogListParams) => [...catalogKeys.disciplinesLists(), params] as const,
	activeDisciplines: () => [...catalogKeys.disciplines(), 'active'] as const,
	disciplineDetail: (id: string) => [...catalogKeys.disciplines(), 'detail', id] as const,
	// Classes
	classes: () => [...catalogKeys.all, 'classes'] as const,
	classesLists: () => [...catalogKeys.classes(), 'list'] as const,
	classList: (params?: CatalogListParams) => [...catalogKeys.classesLists(), params] as const,
	activeClasses: () => [...catalogKeys.classes(), 'active'] as const,
	classDetail: (id: string) => [...catalogKeys.classes(), 'detail', id] as const,
};

// ==================================
// DISCIPLINE HOOKS
// ==================================

export function useDisciplines(params?: CatalogListParams) {
	return useQuery({
		queryKey: catalogKeys.disciplineList(params),
		queryFn: () => catalogService.listDisciplines(params),
	});
}

export function useActiveDisciplines() {
	return useQuery({
		queryKey: catalogKeys.activeDisciplines(),
		queryFn: () => catalogService.getAllActiveDisciplines(),
	});
}

export function useDiscipline(id: string) {
	return useQuery({
		queryKey: catalogKeys.disciplineDetail(id),
		queryFn: () => catalogService.getDisciplineById(id),
		enabled: !!id,
	});
}

export function useCreateDiscipline() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateDisciplineData) => catalogService.createDiscipline(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: catalogKeys.disciplines() });
		},
	});
}

export function useUpdateDiscipline() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateDisciplineData }) =>
			catalogService.updateDiscipline(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: catalogKeys.disciplines() });
		},
	});
}

export function useToggleDisciplineStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => catalogService.toggleDisciplineStatus(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: catalogKeys.disciplines() });
		},
	});
}

// ==================================
// SCHOOL CLASS HOOKS
// ==================================

export function useSchoolClasses(params?: CatalogListParams) {
	return useQuery({
		queryKey: catalogKeys.classList(params),
		queryFn: () => catalogService.listSchoolClasses(params),
	});
}

export function useActiveSchoolClasses() {
	return useQuery({
		queryKey: catalogKeys.activeClasses(),
		queryFn: () => catalogService.getAllActiveSchoolClasses(),
	});
}

export function useSchoolClass(id: string) {
	return useQuery({
		queryKey: catalogKeys.classDetail(id),
		queryFn: () => catalogService.getSchoolClassById(id),
		enabled: !!id,
	});
}

export function useCreateSchoolClass() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateSchoolClassData) => catalogService.createSchoolClass(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: catalogKeys.classes() });
		},
	});
}

export function useUpdateSchoolClass() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateSchoolClassData }) =>
			catalogService.updateSchoolClass(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: catalogKeys.classes() });
		},
	});
}

export function useToggleSchoolClassStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => catalogService.toggleSchoolClassStatus(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: catalogKeys.classes() });
		},
	});
}

// ==================================
// COMBINED HOOKS
// ==================================

export function useDisciplineManagement(params?: CatalogListParams) {
	const listQuery = useDisciplines(params);
	const createMutation = useCreateDiscipline();
	const updateMutation = useUpdateDiscipline();
	const toggleStatusMutation = useToggleDisciplineStatus();

	return {
		disciplines: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading,
		createDiscipline: createMutation.mutateAsync,
		updateDiscipline: updateMutation.mutateAsync,
		toggleStatus: toggleStatusMutation.mutateAsync,
	};
}

export function useSchoolClassManagement(params?: CatalogListParams) {
	const listQuery = useSchoolClasses(params);
	const createMutation = useCreateSchoolClass();
	const updateMutation = useUpdateSchoolClass();
	const toggleStatusMutation = useToggleSchoolClassStatus();

	return {
		classes: listQuery.data?.data ?? [],
		pagination: listQuery.data?.pagination,
		isLoading: listQuery.isLoading,
		createClass: createMutation.mutateAsync,
		updateClass: updateMutation.mutateAsync,
		toggleStatus: toggleStatusMutation.mutateAsync,
	};
}

export default {
	useDisciplineManagement,
	useSchoolClassManagement,
};
