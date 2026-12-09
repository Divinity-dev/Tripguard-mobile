import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert, Image } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, MapPin, Pencil, Trash2, CalendarDays } from "lucide-react-native";
import { getOwnerProperties, deleteOwnerProperty, updateOwnerProperty } from "../../../src/services/dashboardService";
import { colors } from "../../../src/theme/colors";
import { formatNaira } from "../../../src/lib/formatters";

export default function OwnerPropertiesScreen() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["owner-properties"], queryFn: getOwnerProperties });
  const availabilityMutation = useMutation({\n    mutationFn: ({ id, isAvailable }) => updateOwnerProperty(id, { isAvailable }),\n    onSuccess: () => { client.invalidateQueries({ queryKey: ["owner-properties"] }); client.invalidateQueries({ queryKey: ["owner-dashboard"] }); },\n    onError: (error) => Alert.alert("Unable to update availability", error.response?.data?.message || "Please try again."),\n  });\n  const mutation = useMutation({
    mutationFn: deleteOwnerProperty,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["owner-properties"] });
      client.invalidateQueries({ queryKey: ["owner-dashboard"] });
    },
    onError: (error) => Alert.alert("Unable to delete property", error.response?.data?.message || "Please try again."),
  });

  const confirmDelete = (property) => Alert.alert("Delete property?", `This will remove ${property.name} from your listings.`, [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: () => mutation.mutate(property._id) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Owner dashboard</Text></Pressable>
        <View style={styles.titleRow}><Text style={styles.title}>My properties</Text><Pressable style={styles.add} onPress={() => router.push("/owner/properties/new")}><Plus size={17} color={colors.primary} /><Text style={styles.addText}>Add</Text></Pressable></View>
        <Text style={styles.subtitle}>Manage your accommodation listings and availability.</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator size="large" color={colors.primary} style={styles.loading} /> : null}
        {query.isError ? <Text style={styles.empty}>Unable to load properties.</Text> : null}
        {!query.isLoading && (query.data || []).length === 0 ? <Text style={styles.empty}>You have not added a property yet. Tap Add to create your first listing.</Text> : null}
        {(query.data || []).map((property) => (
          <View key={property._id} style={styles.card}>
            {property.images?.[0] ? <Image source={{ uri: property.images[0] }} style={styles.image} /> : <View style={[styles.image, styles.imagePlaceholder]}><Text style={styles.placeholder}>TripGuard property</Text></View>}
            <View style={styles.cardBody}>
              <View style={styles.titleRow}><Text style={styles.name}>{property.name}</Text><Text style={[styles.status, property.isAvailable ? styles.available : styles.unavailable]}>{property.isAvailable ? "Available" : "Unavailable"}</Text></View>
              <View style={styles.location}><MapPin size={13} color={colors.muted} /><Text style={styles.locationText}>{[property.location?.city, property.location?.state].filter(Boolean).join(", ")}</Text></View>
              <Text style={styles.price}>{formatNaira(property.pricePerNight)} <Text style={styles.perNight}>/ night</Text></Text>
              <View style={styles.actions}>
                <Pressable style={styles.edit} onPress={() => router.push({ pathname: "/owner/properties/[id]", params: { id: property._id } })}><Pencil size={14} color={colors.primary} /><Text style={styles.editText}>Edit</Text></Pressable>\n                <Pressable style={styles.edit} onPress={() => router.push({ pathname: "/owner/properties/[id]/availability", params: { id: property._id } })}><CalendarDays size={14} color={colors.primary} /><Text style={styles.editText}>Block dates</Text></Pressable>\n                <Pressable style={styles.edit} onPress={() => availabilityMutation.mutate({ id: property._id, isAvailable: !property.isAvailable })}><Text style={styles.editText}>{property.isAvailable ? "Pause listing" : "Activate listing"}</Text></Pressable>
                <Pressable style={styles.delete} onPress={() => confirmDelete(property)}><Trash2 size={14} color={colors.danger} /><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 17, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 13 },
  title: { color: colors.text, fontSize: 23, fontWeight: "800" },
  add: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.mintSoft, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  addText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 11, marginTop: 6 },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, fontSize: 12, lineHeight: 20, textAlign: "center", marginTop: 45, paddingHorizontal: 20 },
  card: { backgroundColor: colors.white, borderRadius: 15, borderWidth: 1, borderColor: colors.border, overflow: "hidden", marginBottom: 12 },
  image: { width: "100%", height: 165 },
  imagePlaceholder: { backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  placeholder: { color: colors.primary, fontWeight: "700", fontSize: 12 },
  cardBody: { padding: 13, gap: 9 },
  name: { flex: 1, color: colors.text, fontSize: 14, fontWeight: "800" },
  status: { fontSize: 9, fontWeight: "800", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, overflow: "hidden" },
  available: { color: colors.primary, backgroundColor: colors.mintSoft },
  unavailable: { color: colors.warning, backgroundColor: "#FFF4D6" },
  location: { flexDirection: "row", alignItems: "center", gap: 5 },
  locationText: { color: colors.muted, fontSize: 10 },
  price: { color: colors.primary, fontSize: 14, fontWeight: "800" },
  perNight: { color: colors.muted, fontSize: 10, fontWeight: "500" },
  actions: { flexDirection: "row", alignItems: "center", gap: 17, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, marginTop: 3 },
  edit: { flexDirection: "row", alignItems: "center", gap: 5 },
  editText: { color: colors.primary, fontSize: 10, fontWeight: "800" },
  delete: { flexDirection: "row", alignItems: "center", gap: 5 },
  deleteText: { color: colors.danger, fontSize: 10, fontWeight: "800" },
});