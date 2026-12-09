import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react-native";
import { getMyReviews, deleteReview } from "../../src/services/reviewService";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";

export default function TravellerReviewsScreen() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["my-reviews"], queryFn: getMyReviews });
  const mutation = useMutation({
    mutationFn: deleteReview,
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-reviews"] }),
    onError: (error) => Alert.alert("Unable to delete review", error.response?.data?.message || "Please try again."),
  });

  const confirmDelete = (id) => Alert.alert("Delete this review?", "This action cannot be undone.", [
    { text: "Keep review", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: () => mutation.mutate(id) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Dashboard</Text></Pressable><Text style={styles.title}>My reviews</Text><Text style={styles.subtitle}>Your feedback on completed stays.</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && (query.data || []).length === 0 ? <Text style={styles.empty}>You have not submitted any reviews yet. You can review a stay after checking out.</Text> : null}
        {(query.data || []).map((review) => (
          <View key={review._id} style={styles.card}>
            <Text style={styles.name}>{review.accommodation?.name || "Accommodation"}</Text>
            <View style={styles.rating}><Star size={14} color="#D49A20" fill="#D49A20" /><Text style={styles.ratingText}>{review.rating}/5</Text><Text style={styles.date}>{formatDate(review.createdAt)}</Text></View>
            <Text style={styles.comment}>{review.comment}</Text>
            <View style={styles.actions}><Pressable onPress={() => router.push({ pathname: "/traveller/reviews/[id]", params: { id: review._id } })}><Text style={styles.editText}>Edit review</Text></Pressable><Pressable style={styles.delete} onPress={() => confirmDelete(review._id)}><Trash2 size={14} color={colors.danger} /><Text style={styles.deleteText}>Delete review</Text></Pressable></View>
          </View>
        ))}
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
  empty: { color: colors.muted, fontSize: 12, lineHeight: 20, textAlign: "center", marginTop: 45, paddingHorizontal: 20 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, marginBottom: 10, gap: 9 },
  name: { color: colors.text, fontSize: 13, fontWeight: "800" },
  rating: { flexDirection: "row", alignItems: "center", gap: 5 },
  ratingText: { color: colors.text, fontSize: 11, fontWeight: "700" },
  date: { color: colors.muted, fontSize: 10, marginLeft: "auto" },
  comment: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  actions: { flexDirection: "row", alignItems: "center", gap: 16, paddingTop: 4 },
  editText: { color: "#277765", fontSize: 10, fontWeight: "800" },
  delete: { flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", paddingTop: 4 },
  deleteText: { color: colors.danger, fontSize: 10, fontWeight: "700" },
});