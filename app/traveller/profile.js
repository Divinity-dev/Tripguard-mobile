import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from "react-native";
import { router } from "expo-router";
import { useDispatch } from "react-redux";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProfile, updateProfile, changePassword, deactivateAccount } from "../../src/services/userService";
import { logoutUser } from "../../src/store/authActions";
import FormField from "../../src/components/FormField";
import PrimaryButton from "../../src/components/PrimaryButton";
import { colors } from "../../src/theme/colors";

export default function TravellerProfileScreen() {
  const dispatch = useDispatch();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["profile"], queryFn: getProfile });
  const [profile, setProfile] = useState({ firstName: "", lastName: "", phone: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (query.data) setProfile({
      firstName: query.data.firstName || "",
      lastName: query.data.lastName || "",
      phone: query.data.phone || "",
    });
  }, [query.data]);

  const profileMutation = useMutation({
    mutationFn: () => updateProfile(profile),
    onSuccess: (user) => {
      client.setQueryData(["profile"], user);
      setMessage("Profile updated successfully.");
      setError("");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to update profile."),
  });

  const passwordMutation = useMutation({
    mutationFn: () => changePassword(passwords),
    onSuccess: () => {
      setPasswords({ currentPassword: "", newPassword: "" });
      setMessage("Password changed successfully.");
      setError("");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to change password."),
  });

  const handleDeactivate = () => Alert.alert("Deactivate your account?", "You will be signed out and will not be able to use TripGuard until your account is reactivated by support.", [
    { text: "Keep account", style: "cancel" },
    { text: "Deactivate", style: "destructive", onPress: async () => {
      try {
        await deactivateAccount();
        await dispatch(logoutUser());
        router.replace("/");
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to deactivate account.");
      }
    } },
  ]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Dashboard</Text></Pressable>
      <Text style={styles.title}>Profile and security</Text>
      <Text style={styles.subtitle}>Manage your personal information and account access.</Text>
      {query.isLoading ? <Text style={styles.helper}>Loading profile...</Text> : null}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal details</Text>
        <FormField label="First name" value={profile.firstName} onChangeText={(value) => setProfile((current) => ({ ...current, firstName: value }))} placeholder="First name" autoCapitalize="words" />
        <FormField label="Last name" value={profile.lastName} onChangeText={(value) => setProfile((current) => ({ ...current, lastName: value }))} placeholder="Last name" autoCapitalize="words" />
        <FormField label="Phone number" value={profile.phone} onChangeText={(value) => setProfile((current) => ({ ...current, phone: value }))} placeholder="080..." keyboardType="phone-pad" />
        <FormField label="Email address" value={query.data?.email || ""} onChangeText={() => {}} placeholder="Email" />
        <Text style={styles.helper}>Email address is read-only. Use account support if you need to change it.</Text>
        <PrimaryButton title="Save profile" onPress={() => profileMutation.mutate()} loading={profileMutation.isPending} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Change password</Text>
        <FormField label="Current password" value={passwords.currentPassword} onChangeText={(value) => setPasswords((current) => ({ ...current, currentPassword: value }))} placeholder="Current password" secureTextEntry />
        <FormField label="New password" value={passwords.newPassword} onChangeText={(value) => setPasswords((current) => ({ ...current, newPassword: value }))} placeholder="At least 6 characters" secureTextEntry />
        <PrimaryButton title="Update password" onPress={() => passwordMutation.mutate()} loading={passwordMutation.isPending} disabled={!passwords.currentPassword || !passwords.newPassword} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      <Pressable style={styles.secondary} onPress={() => dispatch(logoutUser()).then(() => router.replace("/"))}><Text style={styles.secondaryText}>Log out</Text></Pressable>
      <Pressable style={styles.deactivate} onPress={handleDeactivate}><Text style={styles.deactivateText}>Deactivate account</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 19, paddingBottom: 35, gap: 13 },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 14 },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: -6 },
  card: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 14 },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  helper: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  error: { color: colors.danger, fontSize: 12 },
  success: { color: "#277765", fontSize: 12 },
  secondary: { borderWidth: 1, borderColor: colors.primary, borderRadius: 12, padding: 13, alignItems: "center" },
  secondaryText: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  deactivate: { alignItems: "center", padding: 12 },
  deactivateText: { color: colors.danger, fontSize: 11, fontWeight: "700" },
});