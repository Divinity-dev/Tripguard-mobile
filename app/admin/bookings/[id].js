import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, ShieldCheck } from "lucide-react-native";
import { getBookingById } from "../../../src/services/bookingService";
import { updateAdminBookingStatus } from "../../../src/services/dashboardService";
import { colors } from "../../../src/theme/colors";
import { formatDate, formatNaira } from "../../../src/lib/formatters";

export default function AdminBookingDetailsScreen() {
  const { id } = useLocalSearchParams();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => getBookingById(id), enabled: Boolean(id) });
  const booking = query.data;
  const mutation = useMutation({
    mutationFn: (status) => updateAdminBookingStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["booking", id] });
      client.invalidateQueries({ queryKey: ["admin-bookings"] });
    },
    onError: (error) => Alert.alert("Unable to update booking", error.response?.data?.message || "Please try again."),
  });

  const changeStatus = (status) => Alert.alert("Update booking?", `Change status to ${status}?`, [
    { text: "Cancel", style: "cancel" }, { text: "Confirm", onPress: () => mutation.mutate(status) },
  ]);

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
  if (!booking) return <View style={styles.center}><Text style={styles.title}>Booking not found.</Text></View>;

  const guest = booking.guest || {};
  const accommodation = booking.accommodation || {};

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Bookings</Text></Pressable>
      <Text style={styles.title}>Booking details</Text>
      <Text style={styles.reference}>{booking.bookingReference}</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{accommodation.name || "Accommodation"}</Text>
        <View style={styles.row}><Text style={styles.label}>Booking status</Text><Text style={styles.value}>{booking.bookingStatus}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Payment status</Text><Text style={styles.value}>{booking.paymentStatus}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Dates</Text><Text style={styles.value}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Guests</Text><Text style={styles.value}>{booking.guests}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Total amount</Text><Text style={styles.total}>{formatNaira(booking.totalAmount)}</Text></View>
      </View>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Traveller</Text>
        <Text style={styles.value}>{guest.firstName} {guest.lastName}</Text>
        <Text style={styles.body}>{guest.email}</Text>
        <Text style={styles.body}>{guest.phone || "Phone not provided"}</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.row}><ShieldCheck size={17} color={colors.primary} /><Text style={styles.sectionTitle}>Safety contact</Text></View>
        <Text style={styles.value}>{booking.safetyContact?.name || "Not provided"}</Text>
        <Text style={styles.body}>{booking.safetyContact?.email || "No email supplied"}</Text>
        <Text style={styles.body}>{booking.safetyContact?.phone || "No phone supplied"}</Text>
      </View>
      {["pending", "confirmed"].includes(booking.bookingStatus) ? (
        <View style={styles.actions}>
          {booking.bookingStatus === "pending" && booking.paymentStatus === "paid" ? <Pressable style={styles.confirm} onPress={() => changeStatus("confirmed")}><Text style={styles.confirmText}>Confirm booking</Text></Pressable> : null}
          {booking.bookingStatus === "pending" ? <Pressable style={styles.cancel} onPress={() => changeStatus("cancelled")}><Text style={styles.cancelText}>Cancel booking</Text></Pressable> : null}
          {booking.bookingStatus === "confirmed" ? <Pressable style={styles.confirm} onPress={() => changeStatus("completed")}><Text style={styles.confirmText}>Mark completed</Text></Pressable> : null}
        </View>
      ) : null}
      <Text style={styles.helper}>Administrators cannot perform traveller check-in or check-out. Those actions remain with the traveller so the trusted-contact safety workflow stays accurate.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, paddingBottom: 35, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 12 },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  reference: { color: colors.muted, fontSize: 11, marginTop: -7 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 14, gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: "800" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 9 },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.text, fontSize: 11, fontWeight: "800", textAlign: "right", flex: 1 },
  total: { color: colors.primary, fontSize: 15, fontWeight: "800" },
  body: { color: colors.muted, fontSize: 11 },
  actions: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  confirm: { backgroundColor: colors.primary, paddingHorizontal: 13, paddingVertical: 11, borderRadius: 10 },
  confirmText: { color: colors.white, fontSize: 10, fontWeight: "800" },
  cancel: { borderWidth: 1, borderColor: colors.danger, paddingHorizontal: 13, paddingVertical: 11, borderRadius: 10 },
  cancelText: { color: colors.danger, fontSize: 10, fontWeight: "800" },
  helper: { color: colors.muted, fontSize: 10, lineHeight: 16 },
});