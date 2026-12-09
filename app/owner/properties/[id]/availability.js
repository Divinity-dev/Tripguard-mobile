import { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, TextInput, Alert, ActivityIndicator, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Trash2 } from "lucide-react-native";
import { getOwnerProperty, addUnavailableDates, removeUnavailableDates } from "../../../../src/services/dashboardService";
import { colors } from "../../../../src/theme/colors";
import { formatDate } from "../../../../src/lib/formatters";
import PrimaryButton from "../../../../src/components/PrimaryButton";

const localDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function PropertyAvailabilityScreen() {
  const { id } = useLocalSearchParams();
  const client = useQueryClient();
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 86400000));
  const [picker, setPicker] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const query = useQuery({ queryKey: ["owner-property", id], queryFn: () => getOwnerProperty(id), enabled: Boolean(id) });

  const addMutation = useMutation({
    mutationFn: () => addUnavailableDates(id, { startDate: localDate(startDate), endDate: localDate(endDate), reason: reason.trim() }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["owner-property", id] });
      client.invalidateQueries({ queryKey: ["owner-properties"] });
      setError("");
      setReason("");
      Alert.alert("Dates blocked", "The selected dates are now unavailable for new bookings.");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to block these dates."),
  });

  const removeMutation = useMutation({
    mutationFn: (dateId) => removeUnavailableDates(id, dateId),
    onSuccess: () => client.invalidateQueries({ queryKey: ["owner-property", id] }),
    onError: (requestError) => Alert.alert("Unable to remove dates", requestError.response?.data?.message || "Please try again."),
  });

  const dateChange = (event, selected) => {
    setPicker(null);
    if (event.type === "dismissed" || !selected) return;
    if (picker === "start") {
      setStartDate(selected);
      if (selected >= endDate) setEndDate(new Date(selected.getTime() + 86400000));
    } else setEndDate(selected);
  };

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Property</Text></Pressable>
      <Text style={styles.title}>Manage availability</Text>
      <Text style={styles.subtitle}>{query.data?.name || "Property"} · Block dates when you cannot host guests.</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Block a date range</Text>
        <Text style={styles.label}>Start date</Text>
        <Pressable style={styles.dateButton} onPress={() => setPicker("start")}><CalendarDays size={16} color={colors.primary} /><Text style={styles.dateText}>{formatDate(startDate)}</Text></Pressable>
        <Text style={styles.label}>End date</Text>
        <Pressable style={styles.dateButton} onPress={() => setPicker("end")}><CalendarDays size={16} color={colors.primary} /><Text style={styles.dateText}>{formatDate(endDate)}</Text></Pressable>
        {picker ? <DateTimePicker value={picker === "start" ? startDate : endDate} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} minimumDate={picker === "start" ? new Date() : new Date(startDate.getTime() + 86400000)} onChange={dateChange} /> : null}
        <TextInput value={reason} onChangeText={setReason} placeholder="Reason (optional)" placeholderTextColor="#9AA5A0" style={styles.input} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="Block selected dates" onPress={() => {
          if (endDate <= startDate) { setError("End date must be after start date."); return; }
          addMutation.mutate();
        }} loading={addMutation.isPending} />
      </View>
      <Text style={styles.sectionTitle}>Existing blocked dates</Text>
      {(query.data?.unavailableDates || []).map((range) => (
        <View key={range._id} style={styles.range}>
          <View style={styles.rangeCopy}><Text style={styles.rangeDates}>{formatDate(range.startDate)} – {formatDate(range.endDate)}</Text><Text style={styles.rangeReason}>{range.reason || "Unavailable"}</Text></View>
          <Pressable onPress={() => removeMutation.mutate(range._id)}><Trash2 size={16} color={colors.danger} /></Pressable>
        </View>
      ))}
      {(query.data?.unavailableDates || []).length === 0 ? <Text style={styles.empty}>No blocked dates for this property.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, paddingBottom: 35, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 15 },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: -5, marginBottom: 5 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 15, borderWidth: 1, borderColor: colors.border, gap: 12 },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  label: { color: colors.text, fontSize: 11, fontWeight: "700" },
  dateButton: { minHeight: 45, borderWidth: 1, borderColor: colors.border, borderRadius: 10, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 },
  dateText: { color: colors.text, fontSize: 12, fontWeight: "700" },
  input: { minHeight: 45, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, color: colors.text, fontSize: 12 },
  error: { color: colors.danger, fontSize: 11 },
  range: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rangeCopy: { flex: 1, gap: 4 },
  rangeDates: { color: colors.text, fontSize: 12, fontWeight: "800" },
  rangeReason: { color: colors.muted, fontSize: 10 },
  empty: { color: colors.muted, fontSize: 11, marginTop: 8 },
});