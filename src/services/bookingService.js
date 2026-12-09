import API from "../lib/api";

export const checkAvailability = async (params) => {
  const response = await API.get("/bookings/availability", { params });
  return response.data;
};

export const createBooking = async (booking) => {
  const response = await API.post("/bookings", booking);
  return response.data.booking;
};

export const getMyBookings = async () => {
  const response = await API.get("/bookings/my-bookings");
  return response.data.bookings || [];
};

export const getBookingById = async (bookingId) => {
  const response = await API.get(`/bookings/${bookingId}`);
  return response.data.booking;
};

export const cancelBooking = async (bookingId, cancellationReason = "Cancelled by traveller") => {
  const response = await API.put(`/bookings/${bookingId}/cancel`, { cancellationReason });
  return response.data;
};