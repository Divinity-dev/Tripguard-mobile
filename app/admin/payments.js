import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Search, CreditCard } from "lucide-react-native";
import { getAdminPayments } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatDate, formatNaira } from "../../src/lib/formatters";

export default function AdminPaymentsScreen() {
  const [search, setSearch] = useState("");
  const query = useQuery({ queryKey: ["admin-payments"], queryFn: getAdminPayments });
  const rows = useMemo(() => (query.data || []).filter((payment) => [payment.reference, payment.user?.firstName, payment.user?.lastName, payment.user?.email, payment.status].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase().trim())), [query.data, search]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><Text style={styles.title}>Payments</Text><View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search reference, user or status" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View></View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No payment records found.</Text> : null}
        {rows.map((payment) => (
          <View key={payment._id} style={styles.card}>
            <View style={styles.cardTop}><View style={styles.icon}><CreditCard size={17} color={colors.primary} /></View><View style={styles.copy}><Text style={styles.amount}>{formatNaira(payment.amount)}</Text><Text style={styles.reference}>{payment.reference}</Text></View><Text style={[styles.status, payment.status === "successful" ? styles.success : styles.pending]}>{payment.status}</Text></View>
            <Text style={styles.user}>{[payment.user?.firstName, payment.user?.lastName].filter(Boolean).join(" ") || "Customer"} · {payment.user?.email || ""}</Text>
            <Text style={styles.meta}>Booking: {payment.booking?.bookingReference || "—"}</Text>
            <Text style={styles.meta}>Date: {formatDate(payment.createdAt)}</Text>
            <Text style={styles.meta}>Channel: {payment.channel || "Paystack"}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 17, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  search: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 10, marginTop: 13 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 45 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, marginBottom: 10, gap: 7 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 9 },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  amount: { color: colors.primary, fontSize: 15, fontWeight: "800" },
  reference: { color: colors.muted, fontSize: 9, marginTop: 3 },
  status: { fontSize: 9, fontWeight: "800", textTransform: "capitalize", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, overflow: "hidden" },
  success: { color: colors.primary, backgroundColor: colors.mintSoft },
  pending: { color: colors.warning, backgroundColor: "#FFF4D6" },
  user: { color: colors.text, fontSize: 11, fontWeight: "700" },
  meta: { color: colors.muted, fontSize: 10 },
});