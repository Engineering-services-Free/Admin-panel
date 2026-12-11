import { useQuery } from "@tanstack/react-query";

import { getDashboard } from "@/api/dashboard.api";
import type { DashboardPeriod } from "@/typings/dashboard.typings";

export function useDashboard(period: DashboardPeriod) {
  return useQuery({
    queryKey: ["dashboard", period],
    queryFn: () => getDashboard(period),
    refetchInterval: 30_000,
  });
}
