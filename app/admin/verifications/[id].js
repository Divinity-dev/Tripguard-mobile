import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { MailCheck, ShieldCheck } from "lucide-react-native";
import { getAdminUser } from "../../../src/services/dashboardService";
import { colors } from "../../../src/theme/colors";
import { formatDate } from "../../../src/lib/formatters";

export default function AdminVerificationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const query = useQuery({ queryKey: ["admin-user", id], queryFn: () => getAdminUser(id), enabled: Boolean(id) });
  const user = query.data;

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
  if (!user) return <View style={styles.center}><Text style={styles.title}>Account not found.</Text></View>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Verifications</Text></Pressable>
      <View style={styles.icon}><MailCheck size={24} color={colors.primary} /></View>
      <Text style={styles.title}>Email verification</Text>
      <Text style={styles.subtitle}>{user.firstName} {user.lastName}</Text>
      <View style={styles.card}>
        <View style={styles.row}><Text style={styles.label}>Email</Text><Text style={styles.value}>{user.email}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Account role</Text><Text style={styles.value}>{user.role}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Verification</Text><Text style={styles.value}>{user.isVerified ? "Verified" : "Not verified"}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Account status</Text><Text style={styles.value}>{user.isActive ? "Active" : "Inactive"}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Registration date</Text><Text style={styles.value}>{formatDate(user.createdAt)}</Text></View>
      </View>
      <View style={styles.notice}><ShieldCheck size={17} color={colors.primary} /><Text style={styles.noticeText}>TripGuard currently verifies accounts through email links. The backend does not provide KYC document upload, identity review or manual administrator approval actions.</Text></View>
      <Pressable onPress={() => router.push({ pathname: "/admin/users/[id]", params: { id } })} style={styles.linkButton}><Text style={styles.linkText}>Open user account</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 19, paddingBottom: 35, gap: 13 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 13 },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: -7 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 15, gap: 13 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.text, fontSize: 11, fontWeight: "800", textAlign: "right", flex: 1, textTransform: "capitalize" },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: colors.mintSoft, borderRadius: 12, padding: 12 },
  noticeText: { flex: 1, color: colors.primary, fontSize: 10, lineHeight: 16 },
  linkButton: { backgroundColor: colors.primary, borderRadius: 12, padding: 13, alignItems: "center" },
  linkText: { color: colors.white, fontSize: 11, fontWeight: "800" },
});