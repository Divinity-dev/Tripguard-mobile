import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Menu, ShieldCheck } from "lucide-react-native";
import AppProviders from "../src/providers/AppProviders";
import AuthInitializer from "../src/providers/AuthInitializer";
import RoleRouteGuard from "../src/providers/RoleRouteGuard";
import AppMenu from "../src/components/AppMenu";
import { colors } from "../src/theme/colors";

function AppNavigationLayout() {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <AuthInitializer>
      <RoleRouteGuard />
      <StatusBar style="light" backgroundColor={colors.primary} />
      <Stack
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleAlign: "left",
          headerTitle: () => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <ShieldCheck size={21} color={colors.mint} strokeWidth={2.5} />
              <Text style={{ color: colors.white, fontSize: 18, fontWeight: "800" }}>
                Trip<Text style={{ color: colors.mint }}>Guard</Text>
              </Text>
            </View>
          ),
          headerLeft: () => (
            <Pressable
              onPress={() => setMenuVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              hitSlop={10}
              style={{ padding: 8, marginRight: 8 }}
            >
              <Menu size={23} color={colors.white} />
            </Pressable>
          ),
          headerLeftContainerStyle: { paddingLeft: 8 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Home" }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
      </Stack>
      <AppMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </AuthInitializer>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <AppNavigationLayout />
      </AppProviders>
    </SafeAreaProvider>
  );
}
