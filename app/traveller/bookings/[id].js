import { useState } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MapPin, ShieldCheck, CreditCard } from "lucide-react-native";\nimport * as WebBrowser from "expo-web-browser";
import { getBookingById, cancelBooking } from "../../../src/services/bookingService";\nimport { initializeBookingPayment, verifyBookingPayment } from "../../../src/services/paymentService";
import { colors } from "../../../src/theme/colors";
import { formatDate, formatNaira } from "../../../src/lib/formatters";
import PrimaryButton from "../../../src/components/PrimaryButton";

export default function TravellerBookingDetails() {
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");\n  const [paymentLoading, setPaymentLoading] = useState(false);\n  const [paymentMessage, setPaymentMessage] = useState("");
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => getBookingById(id), enabled: Boolean(id) });
  const booking = query.data;

  const cancelMutation = useMutation({
    mutationFn: () => cancelBooking(id, "Cancelled by traveller"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to cancel booking."),
  });

  const handlePayment = async () => {\n    setPaymentLoading(true);\n    setError("");\n    setPaymentMessage("");\n    try {\n      const payment = await initializeBookingPayment(id);\n      const reference = payment.reference || payment.paystackReference;\n      if (!payment.authorizationUrl || !reference) throw new Error("Paystack did not return a valid checkout session.");\n      await WebBrowser.openBrowserAsync(payment.authorizationUrl);\n      const verified = await verifyBookingPayment(reference);\n      if (verified?.status === "successful") {\n        setPaymentMessage("Payment confirmed successfully.");\n        queryClient.invalidateQueries({ queryKey: ["booking", id] });\n        queryClient.invalidateQueries({ queryKey: ["my-bookings"] });\n      } else {\n        setPaymentMessage("Payment has not been confirmed yet. You can try again.");\n      }\n    } catch (paymentError) {\n      setError(paymentError.response?.data?.message || paymentError.message || "Unable to verify payment.");\n    } finally {\n      setPaymentLoading(false);\n    }\n  };\n\n  const handleCancel = () => Alert.alert("Cancel this booking?", "This action will cancel your reservation. Any refund is subject to the platform's applicable payment process.", [
    { text: "Keep booking", style: "cancel" },
    { text: "Cancel booking", style: "destructive", onPress: () => cancelMutation.mutate() },
  ]);

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!booking) return <View style={styles.center}><Text style={styles.title}>Booking not found.</Text></View>;

  const property = booking.accommodation || {};
  const canCancel = ["pending", "confirmed"].includes(booking.bookingStatus);
  const canReview = ["checked-out", "completed"].includes(booking.bookingStatus);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  My bookings</Text></Pressable>
      <Text style={styles.eyebrow}>BOOKING DETAILS</Text>
      <Text style={styles.title}>{property.name || "Your reservation"}</Text>
      <Text style={styles.reference}>{booking.bookingReference}</Text>
      <View style={styles.card}>
        <View style={styles.statusRow}><Text style={styles.status}>{booking.bookingStatus}</Text><Text style={styles.payment}>{booking.paymentStatus}</Text></View>
        <View style={styles.row}><CalendarDays size={16} color={colors.primary} /><Text style={styles.value}>{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</Text></View>
        <View style={styles.row}><MapPin size={16} color={colors.primary} /><Text style={styles.value}>{[property.location?.address, property.location?.city, property.location?.state].filter(Boolean).join(", ")}</Text></View>
        <View style={styles.separator} />
        <View style={styles.rowBetween}><Text style={styles.label}>Guests</Text><Text style={styles.value}>{booking.guests}</Text></View>
        <View style={styles.rowBetween}><Text style={styles.label}>Nights</Text><Text style={styles.value}>{booking.totalNights}</Text></View>
        <View style={styles.rowBetween}><Text style={styles.label}>Accommodation</Text><Text style={styles.value}>{formatNaira(booking.accommodationAmount)}</Text></View>
        <View style={styles.rowBetween}><Text style={styles.label}>Service fee</Text><Text style={styles.value}>{formatNaira(booking.serviceFee)}</Text></View>
        <View style={styles.rowBetween}><Text style={styles.totalLabel}>Total</Text><Text style={styles.total}>{formatNaira(booking.totalAmount)}</Text></View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Trip protection</Text>
        <Text style={styles.helper}>Notify your trusted contact when you check in and check out.</Text>
        <Pressable style={styles.action} onPress={() => router.push({ pathname: "/traveller/safety/[id]", params: { id } })}><ShieldCheck size={18} color={colors.primary} /><Text style={styles.actionText}>Open safety check-in / check-out</Text></Pressable>
      </View>

      {booking.paymentStatus !== "paid" && booking.bookingStatus !== "cancelled" ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <Text style={styles.helper}>Your booking is not confirmed until payment has been verified.</Text>
          <Pressable style={styles.action} onPress={handlePayment} disabled={paymentLoading}><CreditCard size={18} color={colors.primary} /><Text style={styles.actionText}>{paymentLoading ? "Opening checkout..." : "Continue to payment"}</Text></Pressable>\n          {paymentMessage ? <Text style={styles.helper}>{paymentMessage}</Text> : null}
        </View>
      ) : null}

      {canReview ? <PrimaryButton title="Write a review" onPress={() => router.push({ pathname: "/traveller/reviews/new", params: { accommodation: property._id, name: property.name } })} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {canCancel ? <Pressable style={styles.cancelButton} onPress={handleCancel} disabled={cancelMutation.isPending}><Text style={styles.cancelText}>{cancelMutation.isPending ? "Cancelling..." : "Cancel booking"}</Text></Pressable> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 19, paddingBottom: 35, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 20 },
  eyebrow: { color: "#397A69", fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  reference: { color: colors.muted, fontSize: 11, marginTop: -7 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 15, gap: 12 },
  statusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  status: { color: colors.primary, fontSize: 11, fontWeight: "800", textTransform: "capitalize", backgroundColor: colors.mintSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14 },
  payment: { color: colors.muted, fontSize: 10, textTransform: "capitalize" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  value: { color: colors.text, fontSize: 12, flex: 1 },
  separator: { height: 1, backgroundColor: colors.border },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  label: { color: colors.muted, fontSize: 12 },
  totalLabel: { color: colors.text, fontSize: 13, fontWeight: "800" },
  total: { color: colors.primary, fontSize: 16, fontWeight: "800" },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  helper: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  action: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: colors.mintSoft, padding: 12, borderRadius: 11 },
  actionText: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  cancelButton: { borderWidth: 1, borderColor: colors.danger, borderRadius: 13, alignItems: "center", padding: 14 },
  cancelText: { color: colors.danger, fontSize: 12, fontWeight: "800" },
  error: { color: colors.danger, fontSize: 12 },
});