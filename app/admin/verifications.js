import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Search, ShieldCheck, MailCheck, AlertCircle } from "lucide-react-native";
import { getAdminUsers } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";

export default function AdminVerificationsScreen() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("unverified");
  const query = useQuery({ queryKey: ["admin-users"], queryFn: getAdminUsers });
  const users = query.data || [];
  const verified = users.filter((user) => user.isVerified).length;
  const unverified = users.length - verified;
  const rows = useMemo(() => users.filter((user) => {
    const statusMatch = filter === "all" || (filter === "verified" ? user.isVerified : !user.isVerified);
    const name = [user.firstName, user.lastName, user.email, user.role].filter(Boolean).join(" ").toLowerCase();
    return statusMatch && name.includes(search.toLowerCase().trim());
  }), [users, filter, search]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><Text style={styles.title}>Verifications</Text><Text style={styles.subtitle}>Account email-verification overview.</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stats}>
          <View style={styles.stat}><MailCheck size={19} color={colors.primary} /><Text style={styles.statValue}>{verified}</Text><Text style={styles.statLabel}>Email verified</Text></View>
          <View style={styles.stat}><AlertCircle size={19} color={colors.warning} /><Text style={styles.statValue}>{unverified}</Text><Text style={styles.statLabel}>Not verified</Text></View>
        </View>
        <View style={styles.notice}><ShieldCheck size={18} color={colors.primary} /><Text style={styles.noticeText}>The current backend supports email verification during registration. It does not expose identity-document submission, risk scoring or administrator KYC approval endpoints. This screen therefore reports real email-verification status rather than displaying sample identity requests.</Text></View>
        <View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search name, email or role" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        <View style={styles.filters}>{[["unverified", "Not verified"], ["verified", "Verified"], ["all", "All accounts"]].map(([value, label]) => <Pressable key={value} onPress={() => setFilter(value)} style={[styles.chip, filter === value && styles.chipActive]}><Text style={[styles.chipText, filter === value && styles.chipTextActive]}>{label}</Text></Pressable>)}</View>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {rows.map((user) => <Pressable key={user._id} style={styles.card} onPress={() => router.push({ pathname: "/admin/verifications/[id]", params: { id: user._id } })}><View style={styles.row}><Text style={styles.name}>{user.firstName} {user.lastName}</Text><Text style={[styles.status, user.isVerified ? styles.verified : styles.pending]}>{user.isVerified ? "Verified" : "Not verified"}</Text></View><Text style={styles.email}>{user.email}</Text><Text style={styles.role}>{user.role}</Text></Pressable>)}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No accounts match this filter.</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  subtitle: { color: colors.muted, fontSize: 11, marginTop: 5 },
  content: { padding: 15, paddingBottom: 30 },
  stats: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 13, gap: 6 },
  statValue: { color: colors.primary, fontSize: 22, fontWeight: "800" },
  statLabel: { color: colors.muted, fontSize: 10 },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 9, backgroundColor: colors.mintSoft, borderRadius: 13, padding: 13, marginTop: 12 },
  noticeText: { flex: 1, color: colors.primary, fontSize: 10, lineHeight: 16 },
  search: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 10, backgroundColor: colors.white, marginTop: 14 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  filters: { flexDirection: "row", gap: 7, marginTop: 11 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: colors.white },
  chipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  chipTextActive: { color: colors.primary },
  loading: { marginTop: 30 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 13, marginTop: 9, gap: 5 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  name: { color: colors.text, fontSize: 12, fontWeight: "800" },
  status: { fontSize: 9, fontWeight: "800", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, overflow: "hidden" },
  verified: { color: colors.primary, backgroundColor: colors.mintSoft },
  pending: { color: colors.warning, backgroundColor: "#FFF4D6" },
  email: { color: colors.muted, fontSize: 10 },
  role: { color: colors.primary, fontSize: 9, fontWeight: "800", textTransform: "capitalize" },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 35 },
});