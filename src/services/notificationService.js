import API from "../lib/api";

export const getNotifications = async () => {
  const response = await API.get("/notifications");
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await API.patch(`/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await API.patch("/notifications/read-all");
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await API.delete(`/notifications/${id}`);
  return response.data;
};

export const clearNotifications = async () => {
  const response = await API.delete("/notifications/clear-all");
  return response.data;
};

export const getAdminNotifications = async () => {
  const response = await API.get("/admin/notifications");
  return response.data;
};

export const markAdminNotificationRead = async (id) => {
  const response = await API.patch(`/admin/notifications/${id}/read`);
  return response.data;
};

export const markAllAdminNotificationsRead = async () => {
  const response = await API.patch("/admin/notifications/read-all");
  return response.data;
};

export const deleteAdminNotification = async (id) => {
  const response = await API.delete(`/admin/notifications/${id}`);
  return response.data;
};