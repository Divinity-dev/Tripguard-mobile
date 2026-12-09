import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "tripguard.access-token";

// SecureStore is for native platforms. Expo's web implementation does not
// expose the same native methods, so use browser storage when running on web.
export const getAccessToken = async () => {
  if (Platform.OS === "web") {
    return globalThis.localStorage?.getItem(ACCESS_TOKEN_KEY) || null;
  }

  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
};

export const saveAccessToken = async (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("A valid access token is required.");
  }

  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem(ACCESS_TOKEN_KEY, token);
    return;
  }

  return SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = async () => {
  if (Platform.OS === "web") {
    globalThis.localStorage?.removeItem(ACCESS_TOKEN_KEY);
    return;
  }

  return SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
};
