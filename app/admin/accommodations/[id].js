import { View, Text, ScrollView, Image, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Trash2 } from "lucide-react-native";
import { getAdminAccommodations, deleteAdminAccommodation } from "../../../src/services/dashboardService";
import { colors } from "../../../src/theme/colors";
import { formatNaira } from "../../../src/lib/formatters";

export default function AdminAccommodationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["admin-accommodations"], queryFn: getAdminAccommodations });
  const item = (query.data || []).find((accommodation) => accommodation._id === id);
  const mutation = useMutation({
    mutationFn: () => deleteAdminAccommodation(id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-accommodations"] });
      Alert.alert("Listing deleted", "The accommodation has been removed.", [{ text: "Done", onPress: () => router.back() }]);
    },
    onError: (error) => Alert.alert("Unable to delete listing", error.response?.data?.message || "Please try again."),
  });

  const confirmDelete = () => Alert.alert("Delete accommodation?", "This listing will be permanently removed.", [
    { text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => mutation.mutate() },
  ]);

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
  if (!item) return <View style={styles.center}><Text style={styles.title}>Accommodation not found.</Text></View>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Accommodations</Text></Pressable>
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.subtitle}>{String(item.type || "accommodation").replace("-", " ")}</Text>
      {item.images?.[0] ? <Image source={{ uri: item.images[0] }} style={styles.hero} /> : null}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Listing information</Text>
        <Text style={styles.body}>{item.description}</Text>
        <View style={styles.row}><Text style={styles.label}>Nightly price</Text><Text style={styles.value}>{formatNaira(item.pricePerNight)}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Availability</Text><Text style={styles.value}>{item.isAvailable ? "Available" : "Unavailable"}</Text></View>
        <View style={styles.row}><Text style={styles.label}>Reviews</Text><Text style={styles.value}>{item.totalReviews || 0} · {item.averageRating || 0}/5</Text></View>
        <View style={styles.location}><MapPin size={15} color={colors.muted} /><Text style={styles.body}>{[item.location?.address, item.location?.city, item.location?.lga, item.location?.state].filter(Boolean).join(", ")}</Text></View>
      </View>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Property owner</Text>
        <Text style={styles.value}>{item.owner?.firstName || ""} {item.owner?.lastName || ""}</Text>
        <Text style={styles.body}>{item.owner?.email || "Email unavailable"}</Text>
        <Text style={styles.body}>{item.owner?.phone || "Phone unavailable"}</Text>
      </View>
      <Pressable style={styles.delete} onPress={confirmDelete} disabled={mutation.isPending}><Trash2 size={16} color={colors.danger} /><Text style={styles.deleteText}>{mutation.isPending ? "Deleting..." : "Delete listing"}</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, paddingBottom: 35, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 10 },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 11, textTransform: "capitalize", marginTop: -6 },
  hero: { width: "100%", height: 210, borderRadius: 15 },
  card: { backgroundColor: colors.white, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 15, gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: "800" },
  body: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.text, fontSize: 11, fontWeight: "800" },
  location: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  delete: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, borderWidth: 1, borderColor: colors.danger, borderRadius: 12, padding: 13 },
  deleteText: { color: colors.danger, fontSize: 11, fontWeight: "800" },
});