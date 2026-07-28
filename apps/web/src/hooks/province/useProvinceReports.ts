import { useQuery } from "@tanstack/react-query";
import { provinceReportService } from "../../services/province/report.service";

export const provinceReportKeys = {
    all: ['province-reports'] as const,
};

export const useProvinceReports = () => {
    return useQuery({
        queryKey: provinceReportKeys.all,
        queryFn: () => provinceReportService.getReportData(),
    });
};
