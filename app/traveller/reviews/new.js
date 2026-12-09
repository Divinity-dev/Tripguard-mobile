import { useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react-native";
import { createReview } from "../../../src/services/reviewService";
import { colors } from "../../../src/theme/colors";
import PrimaryButton from "../../../src/components/PrimaryButton";

export default function NewReviewScreen() {
  const { accommodation, bookingId, name } = useLocalSearchParams();
  const client = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const mutation = useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["my-reviews"] });
      client.invalidateQueries({ queryKey: ["accommodation-reviews", accommodation] });
      Alert.alert("Review submitted", "Thank you for sharing your experience.", [{ text: "Done", onPress: () => router.back() }]);
    },
    onError: (error) => Alert.alert("Unable to submit review", error.response?.data?.message || "Please try again."),
  });

  const submit = () => {
    if (!comment.trim()) {
      Alert.alert("Add a comment", "Please write a short review before submitting.");
      return;
    }
    mutation.mutate({ accommodationId: accommodation, bookingId, rating, comment: comment.trim() });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Back</Text></Pressable>
      <Text style={styles.title}>Review your stay</Text>
      <Text style={styles.subtitle}>{name || "Completed accommodation"}</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Your rating</Text>
        <View style={styles.stars}>{[1,2,3,4,5].map((value) => <Pressable key={value} onPress={() => setRating(value)}><Star size={31} color="#D49A20" fill={value <= rating ? "#D49A20" : "transparent"} /></Pressable>)}</View>
        <Text style={styles.ratingText}>{rating} out of 5</Text>
        <Text style={styles.label}>Your review</Text>
        <TextInput value={comment} onChangeText={setComment} placeholder="Tell other travellers about your experience..." placeholderTextColor="#9AA5A0" multiline style={styles.input} />
        <PrimaryButton title="Submit review" onPress={submit} loading={mutation.isPending} disabled={!comment.trim()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 12 },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 16 },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12 },
  card: { backgroundColor: colors.white, borderRadius: 17, padding: 17, borderWidth: 1, borderColor: colors.border, gap: 15, marginTop: 12 },
  label: { color: colors.text, fontSize: 12, fontWeight: "800" },
  stars: { flexDirection: "row", gap: 10 },
  ratingText: { color: colors.primary, fontSize: 12, fontWeight: "700", marginTop: -8 },
  input: { minHeight: 140, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 13, color: colors.text, textAlignVertical: "top", fontSize: 13 },
});