import API from "../lib/api";

export const getProfile = async () => {
  const response = await API.get("/users/profile");
  return response.data.user;
};

export const updateProfile = async (profile) => {
  const response = await API.put("/users/profile", profile);
  return response.data.user;
};

export const changePassword = async (payload) => {
  const response = await API.put("/users/change-password", payload);
  return response.data;
};

export const deactivateAccount = async () => {
  const response = await API.delete("/users/account");
  return response.data;
};

export const getNigerianBanks = async () => {
  const response = await API.get("/users/banks");
  return response.data.banks || [];
};

export const getPaymentAccount = async () => {
  const response = await API.get("/users/payment-account");
  return response.data;
};

export const setupPaymentAccount = async (payload) => {
  const response = await API.post("/users/payment-account", payload);
  return response.data.paymentAccount;
};

export const updatePaymentAccount = async (payload) => {
  const response = await API.put("/users/payment-account", payload);
  return response.data.paymentAccount;
};