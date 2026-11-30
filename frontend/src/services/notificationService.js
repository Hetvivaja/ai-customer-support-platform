import { apiRequest } from "./api";

export const getNotifications = () => apiRequest("/notifications/");

export const markRead = (id) =>
  apiRequest(`/notifications/${id}/read/`, { method: "POST" });

export const markAllRead = () =>
  apiRequest("/notifications/read-all/", { method: "POST" });