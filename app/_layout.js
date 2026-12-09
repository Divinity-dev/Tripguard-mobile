import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppProviders from "../src/providers/AppProviders";
import AuthInitializer from "../src/providers/AuthInitializer";
import RoleRouteGuard from "../src/providers/RoleRouteGuard";
import { colors } from "../src/theme/colors";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <AuthInitializer>
          <StatusBar style="light" backgroundColor={colors.primary} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.primary },
              headerTintColor: colors.white,
              headerTitleStyle: { fontWeight: "700" },
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="register" options={{ headerShown: false }} />
            <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
          </Stack>
        </AuthInitializer>
      </AppProviders>
    </SafeAreaProvider>
  );
}