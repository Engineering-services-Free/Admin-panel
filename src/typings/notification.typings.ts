export interface CareerApplicationNotification {
  id: string;
  applicationId: string;
  applicantName: string;
  jobTitle: string;
  readAt: string | null;
  createdAt: string;
}

export interface GetNotificationsResponse {
  success: true;
  data: CareerApplicationNotification[];
  unreadCount: number;
}

export interface MarkNotificationReadResponse {
  success: true;
  data: CareerApplicationNotification;
}

export interface ClearNotificationResponse {
  success: true;
  data: { cleared: true };
}

export interface ClearAllNotificationsResponse {
  success: true;
  data: { clearedCount: number };
}
