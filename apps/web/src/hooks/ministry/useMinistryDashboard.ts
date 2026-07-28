import { useQuery } from "@tanstack/react-query";
import { ministryDashboardService } from "../../services/ministry/dashboard.service";

export const ministryDashboardKeys = {
    all: ['ministry-dashboard'] as const,
};

export const useMinistryDashboard = () => {
    return useQuery({
        queryKey: ministryDashboardKeys.all,
        queryFn: () => ministryDashboardService.getDashboardStats(),
    });
};
