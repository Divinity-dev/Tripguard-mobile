import { useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import * as WebBrowser from "expo-web-browser";
import { CalendarDays, ShieldCheck } from "lucide-react-native";
import FormField from "../../src/components/FormField";
import PrimaryButton from "../../src/components/PrimaryButton";
import { getAccommodationBySlug } from "../../src/services/accommodationService";
import { checkAvailability, createBooking } from "../../src/services/bookingService";
import { initializeBookingPayment, verifyBookingPayment } from "../../src/services/paymentService";
import { colors } from "../../src/theme/colors";
import { formatDate, formatNaira } from "../../src/lib/formatters";

const toDateString = (date) => {\n  const year = date.getFullYear();\n  const month = String(date.getMonth() + 1).padStart(2, "0");\n  const day = String(date.getDate()).padStart(2, "0");\n  return `${year}-${month}-${day}`;\n};
const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const Input = ({ label, value, onChangeText, placeholder, keyboardType = "default" }) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9AA5A0" keyboardType={keyboardType} style={styles.input} />
  </View>
);

export default function BookingScreen() {
  const { id, slug } = useLocalSearchParams();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [checkIn, setCheckIn] = useState(addDays(new Date(), 1));
  const [checkOut, setCheckOut] = useState(addDays(new Date(), 2));
  const [datePicker, setDatePicker] = useState(null);
  const [guests, setGuests] = useState("1");
  const [specialRequests, setSpecialRequests] = useState("");
  const [safetyName, setSafetyName] = useState("");
  const [safetyEmail, setSafetyEmail] = useState("");
  const [safetyPhone, setSafetyPhone] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const accommodationQuery = useQuery({
    queryKey: ["accommodation", slug],
    queryFn: () => getAccommodationBySlug(slug),
    enabled: Boolean(slug),
  });
  const accommodation = accommodationQuery.data;

  const nights = Math.max(0, Math.ceil((checkOut - checkIn) / 86400000));
  const accommodationAmount = nights * Number(accommodation?.pricePerNight || 0);
  const serviceFee = Math.round(accommodationAmount * 0.05 * 100) / 100;
  const totalAmount = accommodationAmount + serviceFee;

  const handleDateChange = (event, selectedDate) => {
    setDatePicker(null);
    if (event.type === "dismissed" || !selectedDate) return;
    if (datePicker === "checkIn") {
      setCheckIn(selectedDate);
      if (selectedDate >= checkOut) setCheckOut(addDays(selectedDate, 1));
    } else {
      setCheckOut(selectedDate);
    }
  };

  const startPayment = async (bookingRecord) => {
    setLoading(true);
    setError("");
    try {
      const payment = await initializeBookingPayment(bookingRecord._id);
      const reference = payment.reference || payment.paystackReference;
      if (!payment.authorizationUrl || !reference) {
        throw new Error("Paystack did not return a valid checkout session.");
      }

      await WebBrowser.openBrowserAsync(payment.authorizationUrl);
      try {
        const verifiedPayment = await verifyBookingPayment(reference);
        if (verifiedPayment?.status === "successful") {
          setMessage("Payment confirmed. Your booking is now confirmed.");
          setTimeout(() => router.replace("/traveller"), 900);
          return;
        }
      } catch (verificationError) {
        setError(verificationError.response?.data?.message || "We have not received payment confirmation yet. You can try verifying again.");
      }
      setMessage("Checkout closed. Your booking is saved as pending until payment is confirmed.");
    } catch (paymentError) {
      setError(paymentError.response?.data?.message || paymentError.message || "Unable to start payment.");
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (!accommodation) return;
    if (checkOut <= checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }
    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > Number(accommodation.maxGuests || 1)) {
      setError(`Choose between 1 and ${accommodation.maxGuests || 1} guests.`);
      return;
    }
    if (safetyPhone && safetyPhone.replace(/\D/g, "").length < 7) {
      setError("Enter a valid emergency contact phone number.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const availability = await checkAvailability({
        accommodation: id,
        checkInDate: toDateString(checkIn),
        checkOutDate: toDateString(checkOut),
      });
      if (!availability.available) {
        throw new Error(availability.message || "These dates are not available.");
      }

      const created = await createBooking({
        accommodation: id,
        checkInDate: checkIn.toISOString(),
        checkOutDate: checkOut.toISOString(),
        guests: guestCount,
        specialRequests,
        safetyContact: {
          name: safetyName.trim(),
          email: safetyEmail.trim().toLowerCase(),
          phone: safetyPhone.trim(),
        },
      });
      setBooking(created);
      await startPayment(created);
    } catch (bookingError) {
      setError(bookingError.response?.data?.message || bookingError.message || "Unable to create booking.");
      setLoading(false);
    }
  };

  const retryPayment = () => {
    if (booking?._id) startPayment(booking);
  };

  if (accommodationQuery.isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.muted}>Loading booking details...</Text></View>;
  }

  if (!accommodation) {
    return <View style={styles.center}><Text style={styles.title}>Accommodation not found.</Text></View>;
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹  Back to stay</Text></Pressable>
        <Text style={styles.eyebrow}>BOOK YOUR STAY</Text>
        <Text style={styles.title}>{accommodation.name}</Text>
        <Text style={styles.subtitle}>{[accommodation.location?.city, accommodation.location?.state].filter(Boolean).join(", ")}</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your dates</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateField}>
              <Text style={styles.label}>Check-in</Text>
              <Pressable style={styles.dateButton} onPress={() => setDatePicker("checkIn")}><CalendarDays size={17} color={colors.primary} /><Text style={styles.dateText}>{formatDate(checkIn)}</Text></Pressable>
            </View>
            <View style={styles.dateField}>
              <Text style={styles.label}>Check-out</Text>
              <Pressable style={styles.dateButton} onPress={() => setDatePicker("checkOut")}><CalendarDays size={17} color={colors.primary} /><Text style={styles.dateText}>{formatDate(checkOut)}</Text></Pressable>
            </View>
          </View>
          {datePicker ? (
            <DateTimePicker
              value={datePicker === "checkIn" ? checkIn : checkOut}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minimumDate={datePicker === "checkIn" ? new Date() : addDays(checkIn, 1)}
              onChange={handleDateChange}
            />
          ) : null}
          <Input label="Number of guests" value={guests} onChangeText={setGuests} placeholder="1" keyboardType="number-pad" />
          <Text style={styles.hint}>Maximum guests: {accommodation.maxGuests || "Not specified"}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Special requests</Text>
          <TextInput value={specialRequests} onChangeText={setSpecialRequests} placeholder="Anything the host should know? (optional)" placeholderTextColor="#9AA5A0" multiline style={styles.multiline} />
        </View>

        <View style={styles.card}>
          <View style={styles.safetyHeading}><ShieldCheck size={19} color={colors.primary} /><Text style={styles.sectionTitle}>Safety contact</Text></View>
          <Text style={styles.hint}>Add someone TripGuard can contact in connection with your stay. This is optional.</Text>
          <Input label="Contact name" value={safetyName} onChangeText={setSafetyName} placeholder="Full name" />
          <Input label="Contact email" value={safetyEmail} onChangeText={setSafetyEmail} placeholder="contact@example.com" keyboardType="email-address" />
          <Input label="Contact phone" value={safetyPhone} onChangeText={setSafetyPhone} placeholder="080..." keyboardType="phone-pad" />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Price summary</Text>
          <View style={styles.priceRow}><Text style={styles.priceLabel}>{formatNaira(accommodation.pricePerNight)} × {nights} nights</Text><Text style={styles.priceValue}>{formatNaira(accommodationAmount)}</Text></View>
          <View style={styles.priceRow}><Text style={styles.priceLabel}>TripGuard service fee (5%)</Text><Text style={styles.priceValue}>{formatNaira(serviceFee)}</Text></View>
          <View style={styles.separator} />
          <View style={styles.priceRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{formatNaira(totalAmount)}</Text></View>
          <Text style={styles.hint}>The backend recalculates and validates the final amount before payment.</Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        {booking?._id && !loading ? <PrimaryButton title="Try payment again" onPress={retryPayment} /> : <PrimaryButton title={loading ? "Processing..." : "Confirm booking and pay"} onPress={handleBooking} loading={loading} disabled={nights < 1} />}
        {loading ? <Text style={styles.hint}>Keep TripGuard open while checkout starts. Payment confirmation is checked with the server.</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 35, gap: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: colors.background },
  back: { alignSelf: "flex-start", paddingVertical: 5 },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  eyebrow: { color: "#397A69", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginTop: 10 },
  title: { color: colors.text, fontSize: 25, lineHeight: 31, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: -7 },
  card: { backgroundColor: colors.white, borderRadius: 17, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 13 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  dateRow: { flexDirection: "row", gap: 10 },
  dateField: { flex: 1, gap: 6 },
  label: { color: colors.text, fontSize: 11, fontWeight: "700" },
  dateButton: { minHeight: 47, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 7 },
  dateText: { color: colors.text, fontSize: 11, fontWeight: "700" },
  field: { gap: 6 },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 12, color: colors.text, fontSize: 13 },
  hint: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  multiline: { minHeight: 85, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 12, color: colors.text, fontSize: 13, textAlignVertical: "top" },
  safetyHeading: { flexDirection: "row", alignItems: "center", gap: 8 },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  priceLabel: { color: colors.muted, fontSize: 12, flex: 1 },
  priceValue: { color: colors.text, fontSize: 12, fontWeight: "700" },
  separator: { height: 1, backgroundColor: colors.border },
  totalLabel: { color: colors.text, fontSize: 14, fontWeight: "800" },
  totalValue: { color: colors.primary, fontSize: 18, fontWeight: "800" },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18 },
  message: { color: "#277765", fontSize: 12, lineHeight: 18 },
  muted: { color: colors.muted, fontSize: 12 },
});