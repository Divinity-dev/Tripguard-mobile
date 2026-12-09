import { useMemo } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { Building2, CalendarDays, Banknote, Star, Bell, UserRound, PlusCircle, CreditCard, MessageSquare } from "lucide-react-native";
import { getOwnerDashboard } from "../../src/services/dashboardService";
import { getNotifications } from "../../src/services/notificationService";
import StatCard from "../../src/components/StatCard";
import DashboardTile from "../../src/components/DashboardTile";
import { colors } from "../../src/theme/colors";
import { formatNaira } from "../../src/lib/formatters";

export default function OwnerDashboard() {
  const user = useSelector((state) => state.auth.user);
  const query = useQuery({ queryKey: ["owner-dashboard"], queryFn: getOwnerDashboard });
  const notificationsQuery = useQuery({ queryKey: ["notifications"], queryFn: getNotifications });
  const stats = query.data?.stats || {};
  const bookings = query.data?.recentBookings || [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View><Text style={styles.eyebrow}>PROPERTY OWNER</Text><Text style={styles.greeting}>Welcome, {user?.firstName || "host"}</Text></View>
          <Pressable style={styles.avatar} onPress={() => router.push("/traveller/profile")}><UserRound size={20} color={colors.primary} /></Pressable>
        </View>
        <Text style={styles.subtitle}>Manage your listings, guest bookings and earnings.</Text>
        <Pressable style={styles.addButton} onPress={() => router.push("/owner/properties/new")}><PlusCircle size={18} color={colors.primary} /><Text style={styles.addText}>Add a property</Text></Pressable>
      </View>

      {query.isLoading ? <ActivityIndicator size="large" color={colors.primary} style={styles.loading} /> : null}
      {query.isError ? <Text style={styles.error}>Unable to load your owner dashboard. Pull down to retry.</Text> : null}

      <View style={styles.stats}>
        <StatCard label="Properties" value={stats.totalProperties || 0} icon={Building2} />
        <StatCard label="Total bookings" value={stats.totalBookings || 0} icon={CalendarDays} />
        <StatCard label="Pending bookings" value={stats.pendingBookings || 0} icon={Bell} />
        <StatCard label="Confirmed bookings" value={stats.confirmedBookings || 0} icon={CreditCard} />
      </View>

      <View style={styles.earnings}><Text style={styles.earningsLabel}>Your property earnings</Text><Text style={styles.earningsValue}>{formatNaira(stats.totalEarnings || 0)}</Text><Text style={styles.earningsHint}>Based on paid bookings and accommodation earnings before TripGuard's service fee.</Text></View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Manage your business</Text></View>
      <View style={styles.tiles}>
        <DashboardTile title="My properties" description="Add, edit and manage availability" icon={Building2} count={stats.totalProperties || 0} onPress={() => router.push("/owner/properties")} />
        <DashboardTile title="Guest bookings" description="Review and manage reservation requests" icon={CalendarDays} count={stats.pendingBookings || 0} onPress={() => router.push("/owner/bookings")} />
        <DashboardTile title="Payment account" description="Connect your Nigerian bank settlement account" icon={Banknote} onPress={() => router.push("/owner/account")} />
        <DashboardTile title="Guest reviews" description="See ratings and traveller feedback" icon={Star} onPress={() => router.push("/owner/reviews")} />
        <DashboardTile title="Notifications" description="Booking and payment updates" icon={Bell} count={notificationsQuery.data?.unreadCount || 0} onPress={() => router.push("/owner/notifications")} />
        <DashboardTile title="Profile and security" description="Update your account details" icon={UserRound} onPress={() => router.push("/traveller/profile")} />
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Recent bookings</Text><Pressable onPress={() => router.push("/owner/bookings")}><Text style={styles.viewAll}>View all</Text></Pressable></View>
      {bookings.slice(0, 4).map((booking) => (
        <Pressable key={booking._id} style={styles.booking} onPress={() => router.push("/owner/bookings")}>
          <View style={styles.bookingCopy}><Text style={styles.bookingName}>{booking.accommodation?.name || "Property"}</Text><Text style={styles.bookingGuest}>{[booking.guest?.firstName, booking.guest?.lastName].filter(Boolean).join(" ")}</Text></View>
          <Text style={styles.bookingStatus}>{booking.bookingStatus}</Text>
        </Pressable>
      ))}
      {!query.isLoading && bookings.length === 0 ? <Text style={styles.empty}>New guest reservations will appear here.</Text> : null}
      <Pressable onPress={() => router.replace("/")} style={styles.homeLink}><Text style={styles.homeText}>Back to TripGuard home</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 30 },
  header: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.4 },
  greeting: { color: colors.white, fontSize: 24, fontWeight: "800", marginTop: 6 },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" },
  subtitle: { color: "#C5D9D2", fontSize: 12, marginTop: 8 },
  addButton: { backgroundColor: colors.mint, borderRadius: 13, minHeight: 47, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 18 },
  addText: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  loading: { marginTop: 22 },
  error: { color: colors.danger, fontSize: 11, margin: 16 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 9, paddingHorizontal: 16, marginTop: 16 },
  earnings: { backgroundColor: colors.primary, borderRadius: 17, marginHorizontal: 16, marginTop: 12, padding: 17 },
  earningsLabel: { color: "#C5D9D2", fontSize: 10, fontWeight: "700" },
  earningsValue: { color: colors.mint, fontSize: 25, fontWeight: "800", marginTop: 6 },
  earningsHint: { color: "#C5D9D2", fontSize: 9, lineHeight: 15, marginTop: 6 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 17, marginTop: 24, marginBottom: 11 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  viewAll: { color: "#277765", fontSize: 11, fontWeight: "800" },
  tiles: { paddingHorizontal: 16, gap: 9 },
  booking: { marginHorizontal: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  bookingCopy: { flex: 1 },
  bookingName: { color: colors.text, fontSize: 12, fontWeight: "800" },
  bookingGuest: { color: colors.muted, fontSize: 10, marginTop: 4 },
  bookingStatus: { color: colors.primary, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  empty: { color: colors.muted, fontSize: 11, paddingHorizontal: 18 },
  homeLink: { alignSelf: "center", padding: 14, marginTop: 15 },
  homeText: { color: colors.muted, fontSize: 11, fontWeight: "700" },
});