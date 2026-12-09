import API from "../lib/api";

export const initializeBookingPayment = async (bookingId) => {
  const response = await API.post("/payments/initialize", { bookingId });
  return response.data.payment;
};

export const verifyBookingPayment = async (reference) => {
  const response = await API.get(`/payments/verify/${encodeURIComponent(reference)}`);
  return response.data.payment;
};

export const getMyPayments = async () => {
  const response = await API.get("/payments/my-payments");
  return response.data.payments || [];
};