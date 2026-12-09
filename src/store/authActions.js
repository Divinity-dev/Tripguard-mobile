import API from "../lib/api";
import {
  authRequestStart,
  authSuccess,
  authFailure,
  setUser,
  logout,
} from "./authSlice";
import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from "../lib/secureStorage";

export const loginUser = (credentials) => async (dispatch) => {
  dispatch(authRequestStart());

  try {
    const response = await API.post("/auth/mobile/login", credentials);
    const { accessToken, user } = response.data;

    await saveAccessToken(accessToken);
    dispatch(authSuccess({ ...user, _id: user._id || user.id }));

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || "Unable to log in. Please try again.";
    dispatch(authFailure(message));

    const authError = new Error(message);
    authError.emailVerificationRequired =
      Boolean(error.response?.data?.emailVerificationRequired);
    authError.email = credentials.email;
    throw authError;
  }
};

export const registerUser = (formData) => async (dispatch) => {
  dispatch(authRequestStart());

  try {
    const response = await API.post("/auth/register", formData);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || "Unable to create your account.";
    dispatch(authFailure(message));
    throw new Error(message);
  } finally {
    dispatch(authFailure(null));
  }
};

export const getCurrentUser = () => async (dispatch) => {
  const token = await getAccessToken();

  if (!token) {
    dispatch(logout());
    return null;
  }

  try {
    const response = await API.get("/auth/me");
    dispatch(setUser(response.data.user));
    return response.data.user;
  } catch (error) {
    await clearAccessToken();
    dispatch(logout());
    return null;
  }
};

export const logoutUser = () => async (dispatch) => {
  await clearAccessToken();
  dispatch(logout());
};

export const resendVerificationEmail = (email) =>
  API.post("/auth/resend-verification", { email }).then((response) => response.data);

export const verifyEmail = (token, email) =>
  API.get("/auth/verify-email", { params: { token, email } }).then(
    (response) => response.data
  );

export const requestPasswordReset = (email) =>
  API.post("/auth/forgot-password", { email }).then((response) => response.data);

export const verifyResetOtp = (email, otp) =>
  API.post("/auth/verify-reset-otp", { email, otp }).then(
    (response) => response.data
  );

export const resetPassword = (email, newPassword) =>
  API.post("/auth/reset-password", { email, newPassword }).then(
    (response) => response.data
  );