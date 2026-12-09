import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert, Image } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Trash2, MapPin } from "lucide-react-native";
import { getAdminAccommodations, deleteAdminAccommodation } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatNaira } from "../../src/lib/formatters";

export default function AdminAccommodationsScreen() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const query = useQuery({ queryKey: ["admin-accommodations"], queryFn: getAdminAccommodations });
  const mutation = useMutation({
    mutationFn: deleteAdminAccommodation,
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin-accommodations"] }),
    onError: (error) => Alert.alert("Unable to delete listing", error.response?.data?.message || "Please try again."),
  });
  const rows = useMemo(() => (query.data || []).filter((item) => [item.name, item.location?.city, item.location?.state, item.owner?.email].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase().trim())), [query.data, search]);

  const confirmDelete = (item) => Alert.alert("Delete accommodation?", `${item.name} will be permanently removed.`, [
    { text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => mutation.mutate(item._id) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><Text style={styles.title}>Accommodations</Text><View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search property, location or owner" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View></View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No accommodations found.</Text> : null}
        {rows.map((item) => (
          <View key={item._id} style={styles.card}>
            {item.images?.[0] ? <Image source={{ uri: item.images[0] }} style={styles.image} /> : null}
            <View style={styles.cardBody}>
              <View style={styles.titleRow}><Text style={styles.name}>{item.name}</Text><Text style={styles.status}>{item.status || (item.isAvailable ? "Available" : "Unavailable")}</Text></View>
              <View style={styles.meta}><MapPin size={13} color={colors.muted} /><Text style={styles.metaText}>{[item.location?.city, item.location?.state].filter(Boolean).join(", ")}</Text></View>
              <Text style={styles.owner}>Owner: {item.owner?.firstName || ""} {item.owner?.lastName || ""} · {item.owner?.email || "Unknown"}</Text>
              <Text style={styles.price}>{formatNaira(item.pricePerNight)} / night</Text>
              <Pressable style={styles.details} onPress={() => router.push({ pathname: "/admin/accommodations/[id]", params: { id: item._id } })}><Text style={styles.detailsText}>View details</Text></Pressable>
              <Pressable style={styles.delete} onPress={() => confirmDelete(item)}><Trash2 size={14} color={colors.danger} /><Text style={styles.deleteText}>Delete listing</Text></Pressable>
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
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  search: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 10, marginTop: 13 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 45 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, overflow: "hidden", marginBottom: 11 },
  image: { width: "100%", height: 150 },
  cardBody: { padding: 13, gap: 8 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { flex: 1, color: colors.text, fontSize: 13, fontWeight: "800" },
  status: { color: colors.primary, fontSize: 9, fontWeight: "800", textTransform: "capitalize" },
  meta: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { color: colors.muted, fontSize: 10 },
  owner: { color: colors.muted, fontSize: 10 },
  price: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  details: { alignSelf: "flex-start", paddingVertical: 4 },\n  detailsText: { color: "#277765", fontSize: 10, fontWeight: "800" },\n  delete: { flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", paddingVertical: 5 },
  deleteText: { color: colors.danger, fontSize: 10, fontWeight: "800" },
});