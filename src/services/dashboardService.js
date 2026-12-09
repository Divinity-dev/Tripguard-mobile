import API from "../lib/api";

export const getOwnerDashboard = async () => {
  const response = await API.get("/owner/dashboard");
  return response.data;
};

export const getOwnerProperty = async (id) => {
  const response = await API.get(`/accommodations/owner/${id}`);
  return response.data.accommodation;
};

export const getOwnerProperties = async () => {
  const response = await API.get("/accommodations/owner/my-accommodations");
  return response.data.accommodations || [];
};

export const createOwnerProperty = async (property) => {
  const response = await API.post("/accommodations", property);
  return response.data.accommodation;
};

export const updateOwnerProperty = async (id, property) => {
  const response = await API.put(`/accommodations/${id}`, property);
  return response.data.accommodation;
};

export const deleteOwnerProperty = async (id) => {
  const response = await API.delete(`/accommodations/${id}`);
  return response.data;
};

export const addUnavailableDates = async (id, payload) => {
  const response = await API.post(`/accommodations/${id}/unavailable-dates`, payload);
  return response.data;
};

export const removeUnavailableDates = async (id, unavailableDateId) => {
  const response = await API.delete(`/accommodations/${id}/unavailable-dates/${unavailableDateId}`);
  return response.data;
};

export const getOwnerBookings = async () => {
  const response = await API.get("/bookings/owner/my-bookings");
  return response.data.bookings || [];
};

export const updateOwnerBookingStatus = async (id, bookingStatus) => {
  const response = await API.put(`/bookings/${id}/status`, { bookingStatus });
  return response.data.booking;
};

export const getOwnerReviews = async () => {
  const response = await API.get("/reviews/owner");
  return response.data;
};

export const getAdminDashboard = async () => {
  const response = await API.get("/admin/dashboard");
  return response.data;
};

export const getAdminUsers = async () => {
  const response = await API.get("/admin/users");
  return response.data.users || [];
};

export const getAdminUser = async (id) => {
  const response = await API.get(`/admin/users/${id}`);
  return response.data.user;
};

export const updateAdminUserStatus = async (id, isActive) => {
  const response = await API.patch(`/admin/users/${id}`, { isActive });
  return response.data.user;
};

export const getAdminAccommodations = async () => {
  const response = await API.get("/admin/accommodations");
  return response.data.accommodations || [];
};

export const deleteAdminAccommodation = async (id) => {
  const response = await API.delete(`/admin/accommodations/${id}`);
  return response.data;
};

export const getAdminBookings = async () => {
  const response = await API.get("/admin/bookings");
  return response.data.bookings || [];
};

export const updateAdminBookingStatus = async (id, status) => {
  const response = await API.patch(`/admin/bookings/${id}/status`, { status });
  return response.data.booking;
};

export const getAdminPayments = async () => {
  const response = await API.get("/admin/payments");
  return response.data.payments || [];
};

export const getAdminReports = async (range = 30) => {
  const response = await API.get("/admin/reports", { params: { range } });
  return response.data;
};

export const sendAdminEmail = async (payload) => {
  const response = await API.post("/admin/emails/send", payload);
  return response.data;
};
export const getAdminContactMessages = async () => {
  const response = await API.get("/admin/contact-messages");
  return response.data.messages || [];
};

export const updateAdminContactMessage = async (id, payload) => {
  const response = await API.patch(`/admin/contact-messages/${id}`, payload);
  return response.data.contactMessage;
};

export const deleteAdminContactMessage = async (id) => {
  const response = await API.delete(`/admin/contact-messages/${id}`);
  return response.data;
};
