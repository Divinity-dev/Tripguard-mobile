import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react-native";
import { getOwnerReviews } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";
import StatCard from "../../src/components/StatCard";

export default function OwnerReviewsScreen() {
  const query = useQuery({ queryKey: ["owner-reviews"], queryFn: getOwnerReviews });
  const data = query.data || {};
  const stats = data.stats || {};

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Owner dashboard</Text></Pressable><Text style={styles.title}>Guest reviews</Text><Text style={styles.subtitle}>See how travellers rate your properties.</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stats}>
          <StatCard label="Total reviews" value={stats.totalReviews || 0} icon={Star} />
          <StatCard label="Average rating" value={Number(stats.averageRating || 0).toFixed(1)} icon={Star} />
        </View>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {(data.reviews || []).map((review) => (
          <View key={review._id} style={styles.card}>
            <View style={styles.topRow}><Text style={styles.name}>{[review.user?.firstName, review.user?.lastName].filter(Boolean).join(" ") || "Guest"}</Text><View style={styles.rating}><Star size={13} color="#D49A20" fill="#D49A20" /><Text style={styles.ratingText}>{review.rating}/5</Text></View></View>
            <Text style={styles.property}>{review.accommodation?.name || "Your property"}</Text>
            <Text style={styles.comment}>{review.comment}</Text>
            <Text style={styles.date}>{formatDate(review.createdAt)}</Text>
          </View>
        ))}
        {!query.isLoading && (data.reviews || []).length === 0 ? <Text style={styles.empty}>Guest reviews will appear here after completed stays.</Text> : null}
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
  stats: { flexDirection: "row", gap: 10, marginBottom: 12 },
  loading: { marginTop: 35 },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 10, gap: 8 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { color: colors.text, fontSize: 12, fontWeight: "800" },
  rating: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { color: colors.text, fontSize: 10, fontWeight: "800" },
  property: { color: colors.primary, fontSize: 10, fontWeight: "700" },
  comment: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  date: { color: colors.muted, fontSize: 9 },
  empty: { color: colors.muted, textAlign: "center", fontSize: 12, marginTop: 40 },
});