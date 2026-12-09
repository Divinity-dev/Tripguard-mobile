import { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ChartNoAxesCombined, ShieldCheck } from "lucide-react-native";
import { getAdminReports } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatNaira, formatDate } from "../../src/lib/formatters";
import StatCard from "../../src/components/StatCard";

const ranges = [7, 30, 90, 365];

export default function AdminReportsScreen() {
  const [range, setRange] = useState(30);
  const query = useQuery({ queryKey: ["admin-reports", range], queryFn: () => getAdminReports(range) });
  const report = query.data?.report || {};

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><Text style={styles.title}>Reports and analytics</Text><Text style={styles.subtitle}>Platform performance for the selected period.</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ranges}>{ranges.map((value) => <Pressable key={value} onPress={() => setRange(value)} style={[styles.range, range === value && styles.rangeActive]}><Text style={[styles.rangeText, range === value && styles.rangeTextActive]}>{value === 365 ? "12 months" : `${value} days`}</Text></Pressable>)}</ScrollView></View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {query.isError ? <Text style={styles.empty}>Unable to load reports.</Text> : null}
        {!query.isLoading ? <Text style={styles.period}>{report.label || "Report period"}</Text> : null}
        <View style={styles.stats}>
          <StatCard label="Revenue" value={formatNaira(report.revenue || 0)} icon={ChartNoAxesCombined} />
          <StatCard label="Paid bookings" value={report.bookings || 0} />
          <StatCard label="New travellers" value={report.users || 0} />
          <StatCard label="Active listings" value={report.accommodations || 0} />
          <StatCard label="Completed stays" value={report.completedBookings || 0} />
          <StatCard label="Cancelled bookings" value={report.cancelledBookings || 0} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Period comparison</Text>
          <View style={styles.row}><Text style={styles.label}>Current revenue</Text><Text style={styles.value}>{formatNaira(report.revenue || 0)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Previous revenue</Text><Text style={styles.value}>{formatNaira(report.previousRevenue || 0)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Current bookings</Text><Text style={styles.value}>{report.bookings || 0}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Previous bookings</Text><Text style={styles.value}>{report.previousBookings || 0}</Text></View>
        </View>

        <View style={styles.card}>
          <View style={styles.safetyTitle}><ShieldCheck size={18} color={colors.primary} /><Text style={styles.sectionTitle}>Safety activity</Text></View>
          <Text style={styles.safetyValue}>{report.safetyNotifications || 0}</Text>
          <Text style={styles.helper}>Trusted-contact check-in and check-out notifications recorded during this period.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Booking trend</Text>
          {(report.bookingTrend || []).map((item, index) => (
            <View key={item.date || item._id || index} style={styles.trendRow}>
              <Text style={styles.trendDate}>{item.day || item.date || item._id}</Text>
              <View style={styles.barTrack}><View style={[styles.bar, { width: `${Math.min(100, (item.bookings || 0) / Math.max(1, ...report.bookingTrend.map((row) => row.bookings || 0)) * 100)}%` }]} /></View>
              <Text style={styles.trendValue}>{item.bookings || 0}</Text>
            </View>
          ))}
          {(report.bookingTrend || []).length === 0 ? <Text style={styles.helper}>No booking trend data for this period.</Text> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Top accommodation performance</Text>
          {(report.accommodationPerformance || []).slice(0, 10).map((item) => (
            <View key={item._id} style={styles.performance}>
              <View style={styles.performanceCopy}><Text style={styles.property}>{item.name}</Text><Text style={styles.helper}>{[item.location?.city, item.location?.state].filter(Boolean).join(", ")}</Text></View>
              <View style={styles.performanceNumbers}><Text style={styles.performanceValue}>{item.bookings} bookings</Text><Text style={styles.helper}>{formatNaira(item.revenue)} · {item.occupancy ?? 0}% occupancy</Text></View>
            </View>
          ))}
          {(report.accommodationPerformance || []).length === 0 ? <Text style={styles.helper}>No accommodation performance data.</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 17, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  subtitle: { color: colors.muted, fontSize: 11, marginTop: 5 },
  ranges: { gap: 7, paddingTop: 13 },
  range: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  rangeActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  rangeText: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  rangeTextActive: { color: colors.primary },
  content: { padding: 15, paddingBottom: 30, gap: 11 },
  loading: { marginTop: 40 },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 35 },
  period: { color: colors.primary, fontSize: 11, fontWeight: "800" },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 14, gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: "800" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  safetyTitle: { flexDirection: "row", alignItems: "center", gap: 7 },
  safetyValue: { color: colors.primary, fontSize: 24, fontWeight: "800" },
  helper: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  trendRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  trendDate: { width: 62, color: colors.muted, fontSize: 9 },
  barTrack: { flex: 1, height: 8, backgroundColor: colors.background, borderRadius: 5, overflow: "hidden" },
  bar: { height: "100%", backgroundColor: colors.mint, borderRadius: 5 },
  trendValue: { width: 20, textAlign: "right", color: colors.text, fontSize: 10, fontWeight: "800" },
  performance: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 9 },
  performanceCopy: { flex: 1, gap: 3 },
  property: { color: colors.text, fontSize: 11, fontWeight: "800" },
  performanceNumbers: { alignItems: "flex-end", gap: 3 },
  performanceValue: { color: colors.primary, fontSize: 10, fontWeight: "800" },
});