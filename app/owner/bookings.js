import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, CalendarDays, CheckCircle, XCircle } from "lucide-react-native";
import { getOwnerBookings, updateOwnerBookingStatus } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatDate, formatNaira } from "../../src/lib/formatters";

export default function OwnerBookingsScreen() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const query = useQuery({ queryKey: ["owner-bookings"], queryFn: getOwnerBookings });
  const mutation = useMutation({
    mutationFn: ({ id, status }) => updateOwnerBookingStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["owner-bookings"] });
      client.invalidateQueries({ queryKey: ["owner-dashboard"] });
      Alert.alert("Booking updated", "The booking status has been updated.");
    },
    onError: (error) => Alert.alert("Unable to update booking", error.response?.data?.message || "Please try again."),
  });

  const rows = useMemo(() => (query.data || []).filter((booking) => {
    const statusMatch = filter === "all" || booking.bookingStatus === filter;
    const haystack = [booking.bookingReference, booking.guest?.firstName, booking.guest?.lastName, booking.accommodation?.name].filter(Boolean).join(" ").toLowerCase();
    return statusMatch && haystack.includes(search.toLowerCase().trim());
  }), [query.data, filter, search]);

  const updateStatus = (booking, status) => Alert.alert(status === "confirmed" ? "Confirm booking?" : "Cancel booking?", status === "confirmed" ? "The booking must be paid before it can be confirmed." : "This will cancel the pending booking.", [
    { text: "Go back", style: "cancel" },
    { text: status === "confirmed" ? "Confirm" : "Cancel booking", style: status === "cancelled" ? "destructive" : "default", onPress: () => mutation.mutate({ id: booking._id, status }) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Owner dashboard</Text></Pressable>
        <Text style={styles.title}>Guest bookings</Text>
        <View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search guest or booking reference" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {["all", "pending", "confirmed", "checked-in", "checked-out", "completed", "cancelled"].map((value) => <Pressable key={value} onPress={() => setFilter(value)} style={[styles.chip, filter === value && styles.chipActive]}><Text style={[styles.chipText, filter === value && styles.chipTextActive]}>{value === "all" ? "All" : value}</Text></Pressable>)}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No bookings found.</Text> : null}
        {rows.map((booking) => {
          const guestName = [booking.guest?.firstName, booking.guest?.lastName].filter(Boolean).join(" ") || "Guest";
          const canConfirm = booking.bookingStatus === "pending" && booking.paymentStatus === "paid";
          const canCancel = booking.bookingStatus === "pending";
          return (
            <View key={booking._id} style={styles.card}>
              <View style={styles.cardTop}><Text style={styles.property}>{booking.accommodation?.name || "Property"}</Text><Text style={styles.status}>{booking.bookingStatus}</Text></View>
              <Text style={styles.guest}>{guestName} · {booking.guest?.email || ""}</Text>
              <View style={styles.meta}><CalendarDays size={14} color={colors.muted} /><Text style={styles.metaText}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
              <View style={styles.rowBetween}><Text style={styles.reference}>{booking.bookingReference}</Text><Text style={styles.amount}>{formatNaira(booking.totalAmount)}</Text></View>
              <Text style={styles.payment}>Payment: {booking.paymentStatus}</Text>
              {canConfirm || canCancel ? (
                <View style={styles.actions}>
                  {canConfirm ? <Pressable style={styles.confirm} onPress={() => updateStatus(booking, "confirmed")}><CheckCircle size={14} color={colors.white} /><Text style={styles.confirmText}>Confirm</Text></Pressable> : null}
                  {canCancel ? <Pressable style={styles.cancel} onPress={() => updateStatus(booking, "cancelled")}><XCircle size={14} color={colors.danger} /><Text style={styles.cancelText}>Cancel</Text></Pressable> : null}
                </View>
              ) : null}
              {booking.bookingStatus === "pending" && booking.paymentStatus !== "paid" ? <Text style={styles.helper}>Waiting for traveller payment. The backend will not allow confirmation until payment is verified.</Text> : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 17, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  search: { minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: 11, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 11, marginTop: 13 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  filters: { gap: 7, paddingTop: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: colors.background },
  chipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 10, textTransform: "capitalize", fontWeight: "700" },
  chipTextActive: { color: colors.primary },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, textAlign: "center", marginTop: 45, fontSize: 12 },
  card: { backgroundColor: colors.white, borderRadius: 15, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border, gap: 8 },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  property: { flex: 1, color: colors.text, fontSize: 13, fontWeight: "800" },
  status: { color: colors.primary, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  guest: { color: colors.muted, fontSize: 11 },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { color: colors.muted, fontSize: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  reference: { color: colors.muted, fontSize: 10 },
  amount: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  payment: { color: colors.muted, fontSize: 10, textTransform: "capitalize" },
  actions: { flexDirection: "row", gap: 9, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, marginTop: 2 },
  confirm: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.primary, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 10 },
  confirmText: { color: colors.white, fontSize: 10, fontWeight: "800" },
  cancel: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderColor: colors.danger, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 10 },
  cancelText: { color: colors.danger, fontSize: 10, fontWeight: "800" },
  helper: { color: colors.warning, fontSize: 10, lineHeight: 15 },
});