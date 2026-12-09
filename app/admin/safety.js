import { useMemo, useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet, Pressable, ActivityIndicator, RefreshControl } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Search, ShieldAlert, ShieldCheck, Bell, MapPin, CalendarDays } from "lucide-react-native";
import { getAdminBookings } from "../../src/services/bookingService";
import { getSafetyStatus, getSafetyStatusLabel, getSafetyNotificationLabel } from "../../src/utils/safety";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";

const filters = ["all", "protected", "active", "attention", "issue", "completed"];

export default function AdminSafetyScreen() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const bookingsQuery = useQuery({
    queryKey: ["admin-safety-bookings"],
    queryFn: getAdminBookings,
  });

  const bookings = bookingsQuery.data || [];
  const rows = useMemo(() => bookings.map((booking) => ({
    ...booking,
    safetyStatus: getSafetyStatus(booking),
  })).filter((booking) => {
    const matchesFilter = filter === "all" || booking.safetyStatus === filter;
    const haystack = [
      booking.bookingReference,
      booking.guest?.firstName,
      booking.guest?.lastName,
      booking.accommodation?.name,
      booking.safetyContact?.email,
    ].filter(Boolean).join(" ").toLowerCase();
    return matchesFilter && haystack.includes(search.toLowerCase().trim());
  }), [bookings, filter, search]);

  const counts = useMemo(() => {
    const all = bookings.map(getSafetyStatus);
    return {
      protected: all.filter((status) => status === "protected").length,
      active: all.filter((status) => status === "active").length,
      attention: all.filter((status) => status === "attention" || status === "issue").length,
      completed: all.filter((status) => status === "completed").length,
    };
  }, [bookings]);

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Pressable onPress={() => router.replace("/admin")}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable>
        <Text style={styles.title}>Safety monitoring</Text>
        <Text style={styles.subtitle}>Review traveller protection and check-in/check-out notifications.</Text>
        <View style={styles.search}>
          <Search size={17} color={colors.muted} />
          <TextInput value={search} onChangeText={setSearch} placeholder="Search booking, guest or stay" placeholderTextColor="#9AA5A0" style={styles.searchInput} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filters.map((value) => (
            <Pressable key={value} onPress={() => setFilter(value)} style={[styles.filterChip, filter === value && styles.filterChipActive]}>
              <Text style={[styles.filterText, filter === value && styles.filterTextActive]}>{value === "all" ? "All" : value === "issue" ? "Issues" : value.charAt(0).toUpperCase() + value.slice(1)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={bookingsQuery.isRefetching} onRefresh={bookingsQuery.refetch} tintColor={colors.primary} />}>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.statValue}>{counts.protected}</Text><Text style={styles.statLabel}>Protected</Text></View>
          <View style={styles.stat}><Text style={styles.statValue}>{counts.active}</Text><Text style={styles.statLabel}>Active stays</Text></View>
          <View style={styles.stat}><Text style={styles.statValue}>{counts.attention}</Text><Text style={styles.statLabel}>Attention</Text></View>
          <View style={styles.stat}><Text style={styles.statValue}>{counts.completed}</Text><Text style={styles.statLabel}>Completed</Text></View>
        </View>

        {bookingsQuery.isLoading ? <ActivityIndicator size="large" color={colors.primary} style={styles.loading} /> : null}
        {bookingsQuery.isError ? <Text style={styles.empty}>Unable to load safety activity. Pull down to retry.</Text> : null}
        {!bookingsQuery.isLoading && !bookingsQuery.isError && rows.length === 0 ? <Text style={styles.empty}>No bookings match this filter.</Text> : null}

        {rows.map((booking) => {
          const status = booking.safetyStatus;
          const needsAttention = status === "attention" || status === "issue";
          const guestName = [booking.guest?.firstName, booking.guest?.lastName].filter(Boolean).join(" ") || "Traveller";
          return (
            <View key={booking._id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={[styles.statusIcon, needsAttention && styles.statusIconWarning]}>
                  {needsAttention ? <ShieldAlert size={18} color={colors.warning} /> : <ShieldCheck size={18} color={colors.primary} />}
                </View>
                <View style={styles.cardHeading}>
                  <Text style={styles.property}>{booking.accommodation?.name || "Accommodation"}</Text>
                  <Text style={styles.guest}>{guestName} · {booking.bookingReference || "No reference"}</Text>
                </View>
                <View style={[styles.badge, needsAttention && styles.badgeWarning]}><Text style={[styles.badgeText, needsAttention && styles.badgeTextWarning]}>{getSafetyStatusLabel(status)}</Text></View>
              </View>
              <View style={styles.metaRow}><CalendarDays size={14} color={colors.muted} /><Text style={styles.meta}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
              <View style={styles.metaRow}><MapPin size={14} color={colors.muted} /><Text style={styles.meta}>{[booking.accommodation?.location?.city, booking.accommodation?.location?.state].filter(Boolean).join(", ") || "Location unavailable"}</Text></View>
              <View style={styles.notification}><Bell size={14} color={colors.muted} /><Text style={styles.notificationText}>{getSafetyNotificationLabel(booking)}</Text></View>
              <View style={styles.contact}>
                <Text style={styles.contactLabel}>Trusted contact</Text>
                <Text style={styles.contactValue}>{booking.safetyContact?.name || "Not provided"}{booking.safetyContact?.email ? ` · ${booking.safetyContact.email}` : ""}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  top: { backgroundColor: colors.white, paddingHorizontal: 17, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  search: { minHeight: 45, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 11, marginTop: 15 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  filters: { gap: 7, paddingTop: 13 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  filterChipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  filterText: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  filterTextActive: { color: colors.primary },
  content: { padding: 15, paddingBottom: 30 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  stat: { flexGrow: 1, flexBasis: "22%", backgroundColor: colors.white, borderRadius: 13, padding: 11, borderWidth: 1, borderColor: colors.border },
  statValue: { color: colors.primary, fontSize: 19, fontWeight: "800" },
  statLabel: { color: colors.muted, fontSize: 9, marginTop: 3 },
  loading: { marginTop: 40 },
  empty: { color: colors.muted, textAlign: "center", marginTop: 40, fontSize: 12 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 14, marginBottom: 11, borderWidth: 1, borderColor: colors.border, gap: 10 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 9 },
  statusIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  statusIconWarning: { backgroundColor: "#FFF4D6" },
  cardHeading: { flex: 1 },
  property: { color: colors.text, fontSize: 12, fontWeight: "800" },
  guest: { color: colors.muted, fontSize: 10, marginTop: 3 },
  badge: { backgroundColor: colors.mintSoft, borderRadius: 14, paddingHorizontal: 8, paddingVertical: 5 },
  badgeWarning: { backgroundColor: "#FFF4D6" },
  badgeText: { color: colors.primary, fontSize: 9, fontWeight: "800" },
  badgeTextWarning: { color: colors.warning },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  meta: { color: colors.muted, fontSize: 10 },
  notification: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.background, borderRadius: 9, padding: 9 },
  notificationText: { color: colors.muted, fontSize: 10, flex: 1 },
  contact: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 9 },
  contactLabel: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  contactValue: { color: colors.text, fontSize: 10, marginTop: 3 },
});