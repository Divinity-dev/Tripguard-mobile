import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "tripguard.access-token";

export const getAccessToken = () =>
  SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

export const saveAccessToken = (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("A valid access token is required.");
  }

  return SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = () =>
  SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);