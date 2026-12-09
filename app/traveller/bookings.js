import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, TextInput } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Search, CalendarDays } from "lucide-react-native";
import { getMyBookings } from "../../src/services/bookingService";
import { colors } from "../../src/theme/colors";
import { formatDate, formatNaira } from "../../src/lib/formatters";

export default function TravellerBookingsScreen() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const query = useQuery({ queryKey: ["my-bookings"], queryFn: getMyBookings });
  const bookings = query.data || [];
  const filtered = useMemo(() => bookings.filter((booking) => {
    const statusMatch = filter === "all" || booking.bookingStatus === filter;
    const name = [booking.accommodation?.name, booking.bookingReference].filter(Boolean).join(" ").toLowerCase();
    return statusMatch && name.includes(search.toLowerCase().trim());
  }), [bookings, filter, search]);

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Dashboard</Text></Pressable>
        <Text style={styles.title}>My bookings</Text>
        <View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search stay or reference" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {["all", "pending", "confirmed", "checked-in", "checked-out", "completed", "cancelled"].map((value) => (
            <Pressable key={value} onPress={() => setFilter(value)} style={[styles.chip, filter === value && styles.chipActive]}><Text style={[styles.chipText, filter === value && styles.chipTextActive]}>{value === "all" ? "All" : value}</Text></Pressable>
          ))}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {query.isError ? <Text style={styles.empty}>Unable to load bookings. Try again.</Text> : null}
        {!query.isLoading && filtered.length === 0 ? <Text style={styles.empty}>No bookings found.</Text> : null}
        {filtered.map((booking) => (
          <Pressable key={booking._id} style={styles.card} onPress={() => router.push({ pathname: "/traveller/bookings/[id]", params: { id: booking._id } })}>
            <View style={styles.cardTop}><Text style={styles.name}>{booking.accommodation?.name || "Accommodation"}</Text><Text style={styles.status}>{booking.bookingStatus}</Text></View>
            <View style={styles.meta}><CalendarDays size={14} color={colors.muted} /><Text style={styles.metaText}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
            <View style={styles.cardBottom}><Text style={styles.reference}>{booking.bookingReference}</Text><Text style={styles.amount}>{formatNaira(booking.totalAmount)}</Text></View>
            <Text style={styles.payment}>Payment: {booking.paymentStatus || "pending"}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  top: { backgroundColor: colors.white, padding: 17, paddingTop: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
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
  card: { backgroundColor: colors.white, borderRadius: 15, padding: 14, marginBottom: 11, borderWidth: 1, borderColor: colors.border },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  name: { flex: 1, color: colors.text, fontSize: 13, fontWeight: "800" },
  status: { color: colors.primary, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  meta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 11 },
  metaText: { color: colors.muted, fontSize: 11 },
  cardBottom: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  reference: { color: colors.muted, fontSize: 10 },
  amount: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  payment: { color: colors.muted, fontSize: 10, marginTop: 7, textTransform: "capitalize" },
});