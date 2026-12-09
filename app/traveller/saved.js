import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSavedAccommodations, removeSavedAccommodation } from "../../src/services/accommodationService";
import AccommodationCard from "../../src/components/AccommodationCard";
import { colors } from "../../src/theme/colors";

export default function SavedStaysScreen() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["saved-accommodations"], queryFn: getSavedAccommodations });
  const mutation = useMutation({
    mutationFn: removeSavedAccommodation,
    onSuccess: () => client.invalidateQueries({ queryKey: ["saved-accommodations"] }),
    onError: (error) => Alert.alert("Unable to remove stay", error.response?.data?.message || "Try again."),
  });

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Dashboard</Text></Pressable><Text style={styles.title}>Saved stays</Text><Text style={styles.subtitle}>The accommodation you have bookmarked.</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && (query.data || []).length === 0 ? <Text style={styles.empty}>You have not saved any stays yet. Browse accommodation and tap the heart to save a place.</Text> : null}
        {(query.data || []).map((item) => {
          const accommodation = item.accommodation;
          if (!accommodation) return null;
          return <AccommodationCard key={item._id} accommodation={accommodation} saved onPress={() => router.push({ pathname: "/accommodations/[slug]", params: { slug: accommodation.slug } })} onSave={() => mutation.mutate(accommodation._id)} />;
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 5 },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", lineHeight: 20, marginTop: 50, paddingHorizontal: 20 },
});