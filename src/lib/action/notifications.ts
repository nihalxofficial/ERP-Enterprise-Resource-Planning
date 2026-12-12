"use server";

import { backendFetch, backendMutation } from "@/lib/core/server";

export interface AppNotification {
  id: number;
  userId: string;
  storeId: number | null;
  type: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  eventKey: string;
  createdAt: string;
}

export interface NotificationsPage {
  rows: AppNotification[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export async function fetchNotifications(
  page = 1,
): Promise<NotificationsPage> {
  return backendFetch<NotificationsPage>(`/notifications?page=${page}`);
}

export async function fetchNotificationCount(): Promise<{ unread: number }> {
  return backendFetch<{ unread: number }>("/notifications/count");
}

export async function markNotificationRead(id: number) {
  return backendMutation(`/notifications/${id}/read`, null, "PATCH");
}

export async function markAllNotificationsRead() {
  return backendMutation("/notifications/read-all", {}, "POST");
}