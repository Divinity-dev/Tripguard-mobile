import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, CalendarDays } from "lucide-react-native";
import { getAdminBookings, updateAdminBookingStatus } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatDate, formatNaira } from "../../src/lib/formatters";

export default function AdminBookingsScreen() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const query = useQuery({ queryKey: ["admin-bookings"], queryFn: getAdminBookings });
  const mutation = useMutation({
    mutationFn: ({ id, status }) => updateAdminBookingStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-bookings"] });
      client.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => Alert.alert("Unable to update booking", error.response?.data?.message || "Please try again."),
  });
  const rows = useMemo(() => (query.data || []).filter((booking) => {
    const statusMatch = filter === "all" || booking.bookingStatus === filter;
    const text = [booking.bookingReference, booking.guest?.firstName, booking.guest?.lastName, booking.accommodation?.name].filter(Boolean).join(" ").toLowerCase();
    return statusMatch && text.includes(search.toLowerCase().trim());
  }), [query.data, filter, search]);

  const changeStatus = (booking, status) => Alert.alert("Update booking status?", `Set ${booking.bookingReference || "this booking"} to ${status}?`, [
    { text: "Cancel", style: "cancel" },
    { text: "Confirm", onPress: () => mutation.mutate({ id: booking._id, status }) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><Text style={styles.title}>Booking management</Text><View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search booking, guest or property" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{["all", "pending", "confirmed", "checked-in", "checked-out", "completed", "cancelled"].map((value) => <Pressable key={value} onPress={() => setFilter(value)} style={[styles.chip, filter === value && styles.chipActive]}><Text style={[styles.chipText, filter === value && styles.chipTextActive]}>{value === "all" ? "All" : value}</Text></Pressable>)}</ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No bookings found.</Text> : null}
        {rows.map((booking) => (
          <View key={booking._id} style={styles.card}>
            <View style={styles.topRow}><Text style={styles.property}>{booking.accommodation?.name || "Accommodation"}</Text><Text style={styles.status}>{booking.bookingStatus}</Text></View>
            <Text style={styles.guest}>{[booking.guest?.firstName, booking.guest?.lastName].filter(Boolean).join(" ") || "Traveller"} · {booking.guest?.email || ""}</Text>
            <View style={styles.meta}><CalendarDays size={14} color={colors.muted} /><Text style={styles.metaText}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
            <View style={styles.bottom}><Text style={styles.reference}>{booking.bookingReference}</Text><Text style={styles.amount}>{formatNaira(booking.totalAmount)}</Text></View>
            <Text style={styles.payment}>Payment: {booking.paymentStatus}</Text>
            {["pending", "confirmed"].includes(booking.bookingStatus) ? (
              <View style={styles.actions}>
                {booking.bookingStatus === "pending" && booking.paymentStatus === "paid" ? <Pressable style={styles.confirm} onPress={() => changeStatus(booking, "confirmed")}><Text style={styles.confirmText}>Confirm</Text></Pressable> : null}
                {booking.bookingStatus === "pending" ? <Pressable style={styles.cancel} onPress={() => changeStatus(booking, "cancelled")}><Text style={styles.cancelText}>Cancel</Text></Pressable> : null}
                {booking.bookingStatus === "confirmed" ? <Pressable style={styles.complete} onPress={() => changeStatus(booking, "completed")}><Text style={styles.completeText}>Mark completed</Text></Pressable> : null}
              </View>
            ) : null}
            <Pressable onPress={() => router.push({ pathname: "/admin/bookings/[id]", params: { id: booking._id } })}><Text style={styles.detailsText}>View booking details</Text></Pressable>
            <Text style={styles.helper}>Check-in and check-out are traveller actions and cannot be changed by an administrator.</Text>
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
  filters: { gap: 7, paddingTop: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: colors.background },
  chipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 10, textTransform: "capitalize", fontWeight: "700" },
  chipTextActive: { color: colors.primary },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 45 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, marginBottom: 10, gap: 8 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  property: { flex: 1, color: colors.text, fontSize: 12, fontWeight: "800" },
  status: { color: colors.primary, fontSize: 9, fontWeight: "800", textTransform: "capitalize" },
  guest: { color: colors.muted, fontSize: 10 },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { color: colors.muted, fontSize: 10 },
  bottom: { flexDirection: "row", justifyContent: "space-between" },
  reference: { color: colors.muted, fontSize: 10 },
  amount: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  payment: { color: colors.muted, fontSize: 10, textTransform: "capitalize" },
  actions: { flexDirection: "row", gap: 8, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 9 },
  confirm: { backgroundColor: colors.primary, borderRadius: 9, paddingHorizontal: 11, paddingVertical: 8 },
  confirmText: { color: colors.white, fontSize: 10, fontWeight: "800" },
  cancel: { borderWidth: 1, borderColor: colors.danger, borderRadius: 9, paddingHorizontal: 11, paddingVertical: 8 },
  cancelText: { color: colors.danger, fontSize: 10, fontWeight: "800" },
  complete: { backgroundColor: colors.mintSoft, borderRadius: 9, paddingHorizontal: 11, paddingVertical: 8 },
  completeText: { color: colors.primary, fontSize: 10, fontWeight: "800" },
  detailsText: { color: "#277765", fontSize: 10, fontWeight: "800" },\n  helper: { color: colors.muted, fontSize: 9, lineHeight: 14 },
});