import { apiClient } from "./client";
import type {
  CareerApplicationNotification,
  ClearAllNotificationsResponse,
  ClearNotificationResponse,
  GetNotificationsResponse,
  MarkNotificationReadResponse,
} from "@/typings/notification.typings";

type RawNotification = Omit<CareerApplicationNotification, "id"> & {
  id?: string;
  _id?: string;
};

type ResponseWithRawNotification = Omit<
  GetNotificationsResponse,
  "data"
> & {
  data: RawNotification[];
};

function normalizeNotification(
  notification: RawNotification,
): CareerApplicationNotification {
  const { _id, id, ...rest } = notification;
  return { ...rest, id: id ?? _id ?? "" };
}

export function getNotifications(): Promise<GetNotificationsResponse> {
  return apiClient
    .get<ResponseWithRawNotification>("/careers/admin/notifications")
    .then((response) => ({
      ...response.data,
      data: response.data.data.map(normalizeNotification),
    }));
}

export function markNotificationRead(
  id: string,
): Promise<MarkNotificationReadResponse> {
  return apiClient
    .patch<{ success: true; data: RawNotification }>(
      `/careers/admin/notifications/${id}/read`,
    )
    .then((response) => ({
      ...response.data,
      data: normalizeNotification(response.data.data),
    }));
}

export function clearNotification(
  id: string,
): Promise<ClearNotificationResponse> {
  return apiClient
    .patch<ClearNotificationResponse>(
      `/careers/admin/notifications/${id}/clear`,
    )
    .then((response) => response.data);
}

export function clearAllNotifications(): Promise<ClearAllNotificationsResponse> {
  return apiClient
    .patch<ClearAllNotificationsResponse>(
      "/careers/admin/notifications/clear-all",
    )
    .then((response) => response.data);
}
