import { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Heart, Bell, UserRound, Search, ShieldCheck, Star } from "lucide-react-native";
import { getMyBookings } from "../../src/services/bookingService";
import { getSavedAccommodations } from "../../src/services/accommodationService";
import { getNotifications } from "../../src/services/notificationService";
import StatCard from "../../src/components/StatCard";
import DashboardTile from "../../src/components/DashboardTile";
import { colors } from "../../src/theme/colors";

export default function TravellerDashboard() {
  const user = useSelector((state) => state.auth.user);
  const bookingsQuery = useQuery({ queryKey: ["my-bookings"], queryFn: getMyBookings });
  const savedQuery = useQuery({ queryKey: ["saved-accommodations"], queryFn: getSavedAccommodations });
  const notificationsQuery = useQuery({ queryKey: ["notifications"], queryFn: getNotifications });

  const bookings = bookingsQuery.data || [];
  const stats = useMemo(() => ({
    upcoming: bookings.filter((item) => ["pending", "confirmed"].includes(item.bookingStatus)).length,
    completed: bookings.filter((item) => ["completed", "checked-out"].includes(item.bookingStatus)).length,
  }), [bookings]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View><Text style={styles.eyebrow}>TRAVELLER DASHBOARD</Text><Text style={styles.greeting}>Hello, {user?.firstName || "traveller"}</Text></View>
          <Pressable style={styles.avatar} onPress={() => router.push("/traveller/profile")}><UserRound color={colors.primary} size={20} /></Pressable>
        </View>
        <Text style={styles.subtitle}>Your journeys, bookings and saved stays in one place.</Text>
        <Pressable style={styles.searchButton} onPress={() => router.push("/accommodations")}><Search color={colors.primary} size={18} /><Text style={styles.searchText}>Find your next stay</Text></Pressable>
      </View>

      <View style={styles.stats}>
        <StatCard label="Upcoming bookings" value={stats.upcoming} icon={CalendarDays} />
        <StatCard label="Completed stays" value={stats.completed} icon={ShieldCheck} />
        <StatCard label="Saved stays" value={savedQuery.data?.length || 0} icon={Heart} />
        <StatCard label="Unread notifications" value={notificationsQuery.data?.unreadCount || 0} icon={Bell} />
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Your account</Text></View>
      <View style={styles.tiles}>
        <DashboardTile title="My bookings" description="View reservations, payments and trip details" icon={CalendarDays} count={bookings.length} onPress={() => router.push("/traveller/bookings")} />
        <DashboardTile title="Saved stays" description="Places you have bookmarked" icon={Heart} onPress={() => router.push("/traveller/saved")} />
        <DashboardTile title="Trip safety" description="Manage check-in and check-out notifications" icon={ShieldCheck} onPress={() => router.push("/traveller/bookings")} />
        <DashboardTile title="My reviews" description="Rate stays you have completed" icon={Star} onPress={() => router.push("/traveller/reviews")} />
        <DashboardTile title="Notifications" description="Booking and payment updates" icon={Bell} count={notificationsQuery.data?.unreadCount || 0} onPress={() => router.push("/traveller/notifications")} />
        <DashboardTile title="Profile and security" description="Update your personal details and password" icon={UserRound} onPress={() => router.push("/traveller/profile")} />
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Recent bookings</Text><Pressable onPress={() => router.push("/traveller/bookings")}><Text style={styles.viewAll}>View all</Text></Pressable></View>
      {bookingsQuery.isLoading ? <ActivityIndicator color={colors.primary} style={styles.loading} /> : bookings.slice(0, 3).map((booking) => (
        <Pressable key={booking._id} style={styles.booking} onPress={() => router.push({ pathname: "/traveller/bookings/[id]", params: { id: booking._id } })}>
          <View style={styles.bookingCopy}><Text style={styles.bookingName}>{booking.accommodation?.name || "Accommodation"}</Text><Text style={styles.bookingDate}>{new Date(booking.checkInDate).toLocaleDateString("en-NG")} – {new Date(booking.checkOutDate).toLocaleDateString("en-NG")}</Text></View>
          <Text style={styles.bookingStatus}>{booking.bookingStatus}</Text>
        </Pressable>
      ))}
      {!bookingsQuery.isLoading && bookings.length === 0 ? <Text style={styles.empty}>Your bookings will appear here after you reserve a stay.</Text> : null}
      <Pressable onPress={() => router.replace("/")} style={styles.signOut}><Text style={styles.signOutText}>Back to TripGuard home</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 30 },
  header: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.4 },
  greeting: { color: colors.white, fontSize: 25, fontWeight: "800", marginTop: 6 },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" },
  subtitle: { color: "#C5D9D2", fontSize: 12, marginTop: 8 },
  searchButton: { minHeight: 48, backgroundColor: colors.white, borderRadius: 13, flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 13, marginTop: 19 },
  searchText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 9, paddingHorizontal: 16, marginTop: 16 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 17, marginTop: 24, marginBottom: 11 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  viewAll: { color: "#277765", fontSize: 11, fontWeight: "800" },
  tiles: { paddingHorizontal: 16, gap: 9 },
  booking: { marginHorizontal: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  bookingCopy: { flex: 1 },
  bookingName: { color: colors.text, fontSize: 12, fontWeight: "800" },
  bookingDate: { color: colors.muted, fontSize: 10, marginTop: 4 },
  bookingStatus: { color: colors.primary, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  loading: { marginTop: 20 },
  empty: { color: colors.muted, fontSize: 11, paddingHorizontal: 18 },
  signOut: { alignSelf: "center", padding: 14, marginTop: 15 },
  signOutText: { color: colors.muted, fontSize: 11, fontWeight: "700" },
});