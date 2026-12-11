import { apiClient } from "./client";

import type {
  DashboardPeriod,
  GetDashboardResponse,
} from "@/typings/dashboard.typings";

export function getDashboard(
  period: DashboardPeriod = "30d",
): Promise<GetDashboardResponse> {
  return apiClient
    .get<GetDashboardResponse>("/admin/dashboard", { params: { period } })
    .then((response) => response.data);
}
