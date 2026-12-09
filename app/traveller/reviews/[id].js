import { useEffect, useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react-native";
import { getMyReviews, updateReview } from "../../../src/services/reviewService";
import { colors } from "../../../src/theme/colors";
import PrimaryButton from "../../../src/components/PrimaryButton";

export default function EditReviewScreen() {
  const { id } = useLocalSearchParams();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["my-reviews"], queryFn: getMyReviews });
  const review = (query.data || []).find((item) => item._id === id);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (review) {
      setRating(review.rating || 5);
      setComment(review.comment || "");
    }
  }, [review]);

  const mutation = useMutation({
    mutationFn: () => updateReview(id, { rating, comment: comment.trim() }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["my-reviews"] });
      client.invalidateQueries({ queryKey: ["accommodation-reviews", review?.accommodation?._id] });
      Alert.alert("Review updated", "Your review has been updated.", [{ text: "Done", onPress: () => router.back() }]);
    },
    onError: (error) => Alert.alert("Unable to update review", error.response?.data?.message || "Please try again."),
  });

  if (query.isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
  if (!review) return <View style={styles.center}><Text style={styles.title}>Review not found.</Text></View>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  My reviews</Text></Pressable>
      <Text style={styles.title}>Edit your review</Text>
      <Text style={styles.subtitle}>{review.accommodation?.name || "Accommodation"}</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Your rating</Text>
        <View style={styles.stars}>{[1,2,3,4,5].map((value) => <Pressable key={value} onPress={() => setRating(value)}><Star size={31} color="#D49A20" fill={value <= rating ? "#D49A20" : "transparent"} /></Pressable>)}</View>
        <Text style={styles.label}>Your review</Text>
        <TextInput value={comment} onChangeText={setComment} placeholder="Share your experience..." placeholderTextColor="#9AA5A0" multiline style={styles.input} />
        <PrimaryButton title="Save review changes" onPress={() => mutation.mutate()} loading={mutation.isPending} disabled={!comment.trim()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 16 },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12 },
  card: { backgroundColor: colors.white, borderRadius: 17, padding: 17, borderWidth: 1, borderColor: colors.border, gap: 15, marginTop: 12 },
  label: { color: colors.text, fontSize: 12, fontWeight: "800" },
  stars: { flexDirection: "row", gap: 10 },
  input: { minHeight: 140, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 13, color: colors.text, textAlignVertical: "top", fontSize: 13 },
});