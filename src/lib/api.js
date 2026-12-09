import axios from "axios";
import { getAccessToken } from "./secureStorage";

const configuredBaseURL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

const baseURL = configuredBaseURL
  ? /\/api$/i.test(configuredBaseURL)
    ? configuredBaseURL
    : `${configuredBaseURL}/api`
  : undefined;

if (!baseURL) {
  console.error(
    "TripGuard API is not configured. Add EXPO_PUBLIC_API_URL to the mobile app's root .env file and restart Expo."
  );
} else {
  console.info("TripGuard API base URL:", baseURL);
}

const API = axios.create({
  baseURL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

API.interceptors.request.use(async (config) => {
  if (!config.baseURL) {
    throw new Error(
      "TripGuard cannot connect to the backend because EXPO_PUBLIC_API_URL is missing. Check the root .env file and restart Expo."
    );
  }

  const token = await getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === "ERR_NETWORK"
        ? "Could not reach the TripGuard server. Check the API URL and your internet connection."
        : error.message) ||
      "Something went wrong. Please try again.";

    error.userMessage = message;
    return Promise.reject(error);
  }
);

export default API;
