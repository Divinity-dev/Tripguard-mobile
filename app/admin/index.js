import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { Users, Building2, CalendarDays, CreditCard, ChartNoAxesCombined, ShieldCheck, Bell, Mail, MessageSquare, UserRound, FileCheck2 } from "lucide-react-native";
import { getAdminDashboard } from "../../src/services/dashboardService";
import { getAdminNotifications } from "../../src/services/notificationService";
import StatCard from "../../src/components/StatCard";
import DashboardTile from "../../src/components/DashboardTile";
import { colors } from "../../src/theme/colors";
import { formatNaira } from "../../src/lib/formatters";

export default function AdminDashboard() {
  const user = useSelector((state) => state.auth.user);
  const query = useQuery({ queryKey: ["admin-dashboard"], queryFn: getAdminDashboard });
  const notificationsQuery = useQuery({ queryKey: ["admin-notifications"], queryFn: getAdminNotifications });
  const stats = query.data?.stats || {};

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerTop}><View><Text style={styles.eyebrow}>TRIPGUARD ADMIN</Text><Text style={styles.greeting}>Welcome, {user?.firstName || "admin"}</Text></View><View style={styles.avatar}><UserRound size={20} color={colors.primary} /></View></View>
        <Text style={styles.subtitle}>Platform operations, users, bookings and safety oversight.</Text>
      </View>
      {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
      {query.isError ? <Text style={styles.error}>Unable to load admin dashboard. Pull down to retry.</Text> : null}

      <View style={styles.stats}>
        <StatCard label="Travellers" value={stats.totalUsers || 0} icon={Users} />
        <StatCard label="Property owners" value={stats.totalOwners || 0} icon={UserRound} />
        <StatCard label="Accommodations" value={stats.totalAccommodations || 0} icon={Building2} />
        <StatCard label="Bookings" value={stats.totalBookings || 0} icon={CalendarDays} />
        <StatCard label="Successful payments" value={stats.successfulPayments || 0} icon={CreditCard} />
        <StatCard label="Pending listings" value={stats.pendingAccommodations || 0} icon={Building2} />
        <StatCard label="Contact messages" value={stats.totalContactMessages || 0} icon={MessageSquare} />
        <StatCard label="Pending bookings" value={stats.pendingBookings || 0} icon={Bell} />
      </View>

      <View style={styles.revenue}><Text style={styles.revenueLabel}>Total platform revenue</Text><Text style={styles.revenueValue}>{formatNaira(stats.totalRevenue || 0)}</Text><Text style={styles.revenueHint}>Aggregated from successful payments.</Text></View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Platform management</Text></View>
      <View style={styles.tiles}>
        <DashboardTile title="Users" description="Manage traveller, owner and admin accounts" icon={Users} count={stats.totalUsers + stats.totalOwners || 0} onPress={() => router.push("/admin/users")} />
        <DashboardTile title="Accommodations" description="Review and manage property listings" icon={Building2} count={stats.totalAccommodations || 0} onPress={() => router.push("/admin/accommodations")} />
        <DashboardTile title="Bookings" description="Monitor reservations and booking status" icon={CalendarDays} count={stats.totalBookings || 0} onPress={() => router.push("/admin/bookings")} />
        <DashboardTile title="Payments" description="Review Paystack transactions" icon={CreditCard} count={stats.successfulPayments || 0} onPress={() => router.push("/admin/payments")} />
        <DashboardTile title="Reports and analytics" description="Revenue, bookings, users and safety trends" icon={ChartNoAxesCombined} onPress={() => router.push("/admin/reports")} />
        <DashboardTile title="Safety monitoring" description="Traveller check-in and trusted-contact notifications" icon={ShieldCheck} onPress={() => router.push("/admin/safety")} />
        <DashboardTile title="Verifications" description="Monitor email-verification status" icon={FileCheck2} onPress={() => router.push("/admin/verifications")} />
        <DashboardTile title="Contact inbox" description="Respond to traveller and owner enquiries" icon={MessageSquare} count={stats.unreadContactMessages || 0} onPress={() => router.push("/admin/contact-messages")} />
        <DashboardTile title="Email campaigns" description="Send platform updates to owners and travellers" icon={Mail} onPress={() => router.push("/admin/email-campaigns")} />
        <DashboardTile title="Notifications" description="Platform alerts and activity" icon={Bell} count={notificationsQuery.data?.unreadCount || 0} onPress={() => router.push("/admin/notifications")} />
        <DashboardTile title="Profile and security" description="Update your administrator account" icon={UserRound} onPress={() => router.push("/traveller/profile")} />
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Recent activity</Text></View>
      {(query.data?.recentBookings || []).slice(0, 4).map((booking) => (
        <View key={booking._id} style={styles.activity}><Text style={styles.activityTitle}>{booking.accommodation?.name || "Booking"}</Text><Text style={styles.activityText}>{[booking.guest?.firstName, booking.guest?.lastName].filter(Boolean).join(" ") || "Traveller"} · {booking.bookingStatus}</Text><Text style={styles.activityAmount}>{formatNaira(booking.totalAmount)}</Text></View>
      ))}
      <Pressable onPress={() => router.replace("/")} style={styles.homeLink}><Text style={styles.homeText}>Back to TripGuard home</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 30 },
  header: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.5 },
  greeting: { color: colors.white, fontSize: 24, fontWeight: "800", marginTop: 6 },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" },
  subtitle: { color: "#C5D9D2", fontSize: 12, marginTop: 8 },
  loading: { marginTop: 22 },
  error: { color: colors.danger, fontSize: 11, margin: 16 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 15, marginTop: 16 },
  revenue: { backgroundColor: colors.primary, borderRadius: 16, marginHorizontal: 15, marginTop: 12, padding: 16 },
  revenueLabel: { color: "#C5D9D2", fontSize: 10, fontWeight: "700" },
  revenueValue: { color: colors.mint, fontSize: 24, fontWeight: "800", marginTop: 5 },
  revenueHint: { color: "#C5D9D2", fontSize: 9, marginTop: 5 },
  sectionHeader: { paddingHorizontal: 17, marginTop: 23, marginBottom: 10 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  tiles: { paddingHorizontal: 15, gap: 8 },
  activity: { marginHorizontal: 15, marginBottom: 8, padding: 12, borderRadius: 12, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  activityTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  activityText: { color: colors.muted, fontSize: 10, marginTop: 4 },
  activityAmount: { color: colors.primary, fontSize: 11, fontWeight: "800", marginTop: 6 },
  homeLink: { alignSelf: "center", padding: 14, marginTop: 15 },
  homeText: { color: colors.muted, fontSize: 11, fontWeight: "700" },
});