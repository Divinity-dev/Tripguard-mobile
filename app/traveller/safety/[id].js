import { useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, ShieldAlert, Mail, Phone, CalendarCheck, MapPin } from "lucide-react-native";
import { getBookingById, checkInBooking, checkOutBooking } from "../../../src/services/bookingService";
import { getSafetyStatus, getSafetyStatusLabel, getSafetyNotificationLabel, getNigeriaDateKey } from "../../../src/utils/safety";
import { colors } from "../../../src/theme/colors";
import { formatDate } from "../../../src/lib/formatters";
import PrimaryButton from "../../../src/components/PrimaryButton";

export default function TravellerSafetyScreen() {
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const [safetyEmail, setSafetyEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const bookingQuery = useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBookingById(id),
    enabled: Boolean(id),
  });
  const booking = bookingQuery.data;
  const contact = booking?.safetyContact || {};
  const status = getSafetyStatus(booking);

  const checkInMutation = useMutation({
    mutationFn: () => checkInBooking(id, (safetyEmail.trim() || contact.email || "").toLowerCase()),
    onSuccess: (updated) => {
      queryClient.setQueryData(["booking", id], updated);
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      setMessage("You are checked in. Your trusted contact has been notified by email.");
      setError("");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to complete check-in."),
  });

  const checkOutMutation = useMutation({
    mutationFn: () => checkOutBooking(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(["booking", id], updated);
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      setMessage("Check-out completed. Your trusted contact has been notified.");
      setError("");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to complete check-out."),
  });

  if (bookingQuery.isLoading) {
    return <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /><Text style={styles.muted}>Loading trip protection...</Text></View>;
  }

  if (!booking) {
    return <View style={styles.center}><Text style={styles.title}>Booking not found.</Text><Pressable onPress={() => router.back()}><Text style={styles.link}>Go back</Text></Pressable></View>;
  }

  const isPaid = booking.paymentStatus === "paid";
  const canCheckIn = booking.bookingStatus === "confirmed" && isPaid;
  const canCheckOut = booking.bookingStatus === "checked-in";
  const isBusy = checkInMutation.isPending || checkOutMutation.isPending;

  const handleCheckIn = () => {
    if (!(safetyEmail.trim() || contact.email)) {
      setError("Enter the email address of your trusted safety contact.");
      return;
    }
    Alert.alert(
      "Confirm check-in",
      "TripGuard will email your trusted contact to let them know you have checked in.",
      [{ text: "Cancel", style: "cancel" }, { text: "Confirm check-in", onPress: () => checkInMutation.mutate() }]
    );
  };

  const handleCheckOut = () => {
    Alert.alert(
      "Confirm check-out",
      "TripGuard will email your trusted contact to let them know you have checked out.",
      [{ text: "Cancel", style: "cancel" }, { text: "Confirm check-out", onPress: () => checkOutMutation.mutate() }]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹  Back to booking</Text></Pressable>
      <View style={styles.headerIcon}><ShieldCheck color={colors.primary} size={27} /></View>
      <Text style={styles.eyebrow}>TRIPGUARD PROTECTION</Text>
      <Text style={styles.title}>Your stay safety</Text>
      <Text style={styles.subtitle}>Let someone you trust know when you arrive and when you leave.</Text>

      <View style={styles.card}>
        <View style={styles.statusRow}>
          <View style={styles.statusIcon}>{status === "issue" || status === "attention" ? <ShieldAlert size={20} color={colors.warning} /> : <ShieldCheck size={20} color={colors.primary} />}</View>
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>{getSafetyStatusLabel(status)}</Text>
            <Text style={styles.statusSubtitle}>{getSafetyNotificationLabel(booking)}</Text>
          </View>
        </View>
        <Text style={styles.property}>{booking.accommodation?.name || "Your accommodation"}</Text>
        <View style={styles.infoRow}><CalendarCheck size={15} color={colors.muted} /><Text style={styles.infoText}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
        <View style={styles.infoRow}><MapPin size={15} color={colors.muted} /><Text style={styles.infoText}>{[booking.accommodation?.location?.city, booking.accommodation?.location?.state].filter(Boolean).join(", ")}</Text></View>
        <Text style={styles.reference}>Booking reference: {booking.bookingReference}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Trusted safety contact</Text>
        <Text style={styles.helper}>This is the person who receives TripGuard check-in and check-out email notifications.</Text>
        {contact.name ? <View style={styles.infoRow}><Text style={styles.infoText}>{contact.name}</Text></View> : null}
        {contact.email ? <View style={styles.infoRow}><Mail size={15} color={colors.muted} /><Text style={styles.infoText}>{contact.email}</Text></View> : null}
        {contact.phone ? <View style={styles.infoRow}><Phone size={15} color={colors.muted} /><Text style={styles.infoText}>{contact.phone}</Text></View> : null}
        {canCheckIn ? (
          <>
            <Text style={styles.fieldLabel}>Safety contact email</Text>
            <TextInput value={safetyEmail || contact.email || ""} onChangeText={setSafetyEmail} placeholder="trusted.person@example.com" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <Text style={styles.helper}>Check-in is available only on your scheduled check-in date ({getNigeriaDateKey(booking.checkInDate)}).</Text>
          </>
        ) : null}
        {canCheckOut ? <Text style={styles.helper}>Check-out is available only on your scheduled check-out date ({getNigeriaDateKey(booking.checkOutDate)}).</Text> : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      {canCheckIn ? <PrimaryButton title="Check in and notify contact" onPress={handleCheckIn} loading={isBusy} disabled={!safetyEmail.trim() && !contact.email} /> : null}
      {canCheckOut ? <PrimaryButton title="Check out and notify contact" onPress={handleCheckOut} loading={isBusy} /> : null}
      {!canCheckIn && !canCheckOut ? <Text style={styles.helper}>Safety check-in becomes available after payment is confirmed. Check-out becomes available after you check in.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 35, gap: 13 },
  center: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", gap: 12 },
  back: { alignSelf: "flex-start", paddingVertical: 5 },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  headerIcon: { width: 55, height: 55, borderRadius: 18, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center", marginTop: 20 },
  eyebrow: { color: "#397A69", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginTop: 5 },
  title: { color: colors.text, fontSize: 26, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: -6 },
  card: { backgroundColor: colors.white, borderRadius: 17, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 11 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  statusIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  statusCopy: { flex: 1 },
  statusTitle: { color: colors.text, fontSize: 14, fontWeight: "800" },
  statusSubtitle: { color: colors.muted, fontSize: 11, marginTop: 3 },
  property: { color: colors.primary, fontSize: 16, fontWeight: "800", marginTop: 6 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  infoText: { color: colors.muted, fontSize: 12 },
  reference: { color: colors.muted, fontSize: 10, marginTop: 5 },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  helper: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  fieldLabel: { color: colors.text, fontSize: 11, fontWeight: "700", marginTop: 4 },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 12, color: colors.text, fontSize: 13 },
  error: { color: colors.danger, fontSize: 12 },
  success: { color: "#277765", fontSize: 12, lineHeight: 18 },
  link: { color: "#277765", fontWeight: "700" },
});