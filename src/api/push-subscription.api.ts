import { apiClient } from "./client";

interface ApiResponse<Data> {
  success: true;
  data: Data;
}

export interface PushSubscriptionPayload {
  endpoint: string;
  expirationTime: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export async function getPushPublicKey(): Promise<string> {
  const response = await apiClient.get<
    ApiResponse<{ publicKey: string }>
  >("/careers/admin/notifications/push/public-key");
  return response.data.data.publicKey;
}

export async function savePushSubscription(
  subscription: PushSubscriptionPayload,
): Promise<void> {
  await apiClient.post<ApiResponse<{ subscribed: true }>>(
    "/careers/admin/notifications/push/subscription",
    subscription,
  );
}

export async function removePushSubscription(
  endpoint: string,
): Promise<void> {
  await apiClient.delete<ApiResponse<{ unsubscribed: true }>>(
    "/careers/admin/notifications/push/subscription",
    { data: { endpoint } },
  );
}
