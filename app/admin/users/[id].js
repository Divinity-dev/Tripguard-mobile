import { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserRound, MailCheck, ShieldCheck } from "lucide-react-native";
import { getAdminUser, updateAdminUserStatus } from "../../../src/services/dashboardService";
import { colors } from "../../../src/theme/colors";
import { formatDate } from "../../../src/lib/formatters";
import PrimaryButton from "../../../src/components/PrimaryButton";

export default function AdminUserDetailsScreen() {
  const { id } = useLocalSearchParams();
  const client = useQueryClient();
  const [error, setError] = useState("");
  const query = useQuery({ queryKey: ["admin-user", id], queryFn: () => getAdminUser(id), enabled: Boolean(id) });
  const user = query.data;
  const mutation = useMutation({
    mutationFn: () => updateAdminUserStatus(id, !user.isActive),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-user", id] });
      client.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to update account."),
  });

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
  if (!user) return <View style={styles.center}><Text style={styles.title}>User not found.</Text></View>;

  const toggle = () => Alert.alert(user.isActive ? "Deactivate this account?" : "Activate this account?", `${user.firstName} ${user.lastName}`, [
    { text: "Cancel", style: "cancel" }, { text: user.isActive ? "Deactivate" : "Activate", style: user.isActive ? "destructive" : "default", onPress: () => mutation.mutate() },
  ]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  User management</Text></Pressable>
      <View style={styles.avatar}><UserRound size={26} color={colors.primary} /></View>
      <Text style={styles.title}>{user.firstName} {user.lastName}</Text>
      <Text style={styles.subtitle}>{user.email}</Text>
      <View style={styles.card}>
        <View style={styles.row}><Text style={styles.label}>Role</Text><Text style={styles.value}>{user.role}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Account status</Text><Text style={styles.value}>{user.isActive ? "Active" : "Inactive"}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Email verification</Text><Text style={styles.value}>{user.isVerified ? "Verified" : "Not verified"}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Phone</Text><Text style={styles.value}>{user.phone || "Not provided"}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Joined</Text><Text style={styles.value}>{formatDate(user.createdAt)}</Text></View>
        {user.lastLogin ? <View style={styles.row}><Text style={styles.label}>Last login</Text><Text style={styles.value}>{formatDate(user.lastLogin)}</Text></View> : null}
      </View>
      <View style={styles.note}><MailCheck size={17} color={colors.primary} /><Text style={styles.noteText}>Email verification is handled through the registration email link. The current API does not provide manual identity-document verification.</Text></View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={user.isActive ? "Deactivate account" : "Activate account"} onPress={toggle} loading={mutation.isPending} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 19, paddingBottom: 35, gap: 13 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 17 },
  avatar: { width: 58, height: 58, borderRadius: 18, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: -7 },
  card: { backgroundColor: colors.white, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 15, gap: 13 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.text, fontSize: 11, fontWeight: "800", textTransform: "capitalize", textAlign: "right", flex: 1 },
  note: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: colors.mintSoft, padding: 12, borderRadius: 12 },
  noteText: { flex: 1, color: colors.primary, fontSize: 10, lineHeight: 15 },
  error: { color: colors.danger, fontSize: 11 },
});