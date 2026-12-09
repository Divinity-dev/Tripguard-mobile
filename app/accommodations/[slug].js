import { useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Heart, MapPin, Star, Users, BedDouble, Bath, ShieldCheck, Wifi, Car, Utensils } from "lucide-react-native";
import { getAccommodationBySlug, getAccommodationReviews, getSavedAccommodations, saveAccommodation, removeSavedAccommodation } from "../../src/services/accommodationService";
import { colors } from "../../src/theme/colors";
import { formatNaira } from "../../src/lib/formatters";
import Footer from "../../src/components/Footer";

const amenityIcons = { wifi: Wifi, parking: Car, kitchen: Utensils };

export default function AccommodationDetailsScreen() {
  const { slug } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [activeImage, setActiveImage] = useState(0);

  const accommodationQuery = useQuery({
    queryKey: ["accommodation", slug],
    queryFn: () => getAccommodationBySlug(slug),
    enabled: Boolean(slug),
  });
  const accommodation = accommodationQuery.data;

  const savedQuery = useQuery({
    queryKey: ["saved-accommodations"],
    queryFn: getSavedAccommodations,
    enabled: isAuthenticated,
    retry: false,
  });
  const saved = (savedQuery.data || []).some((item) => (item.accommodation?._id || item.accommodation?.id) === accommodation?._id);

  const reviewsQuery = useQuery({
    queryKey: ["accommodation-reviews", accommodation?._id],
    queryFn: () => getAccommodationReviews(accommodation._id),
    enabled: Boolean(accommodation?._id),
  });

  const saveMutation = useMutation({
    mutationFn: () => saved ? removeSavedAccommodation(accommodation._id) : saveAccommodation(accommodation._id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-accommodations"] }),
    onError: (error) => Alert.alert("Unable to update saved stays", error.response?.data?.message || "Please try again."),
  });

  if (accommodationQuery.isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.loadingText}>Loading accommodation...</Text></View>;
  }

  if (accommodationQuery.isError || !accommodation) {
    return <View style={styles.center}><Text style={styles.errorTitle}>We couldn't load this stay.</Text><Pressable onPress={() => router.back()}><Text style={styles.link}>Go back</Text></Pressable></View>;
  }

  const images = accommodation.images?.length ? accommodation.images : [];
  const location = accommodation.location || {};
  const owner = accommodation.owner || {};
  const reviews = reviewsQuery.data?.reviews || reviewsQuery.data?.data || [];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imageContainer}>
          {images[activeImage] ? <Image source={{ uri: images[activeImage] }} style={styles.heroImage} resizeMode="cover" /> : <View style={[styles.heroImage, styles.imageFallback]}><Text style={styles.fallbackText}>TripGuard stay</Text></View>}
          <Pressable style={styles.backButton} onPress={() => router.back()}><Text style={styles.backText}>‹  Back</Text></Pressable>
          <Pressable style={styles.saveButton} onPress={() => isAuthenticated ? saveMutation.mutate() : router.push("/login")}><Heart size={20} color={saved ? colors.danger : colors.primary} fill={saved ? colors.danger : "transparent"} /></Pressable>
        </View>
        {images.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnails}>
            {images.map((image, index) => <Pressable key={image + index} onPress={() => setActiveImage(index)}><Image source={{ uri: image }} style={[styles.thumbnail, activeImage === index && styles.thumbnailActive]} /></Pressable>)}
          </ScrollView>
        ) : null}

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <View style={styles.titleCopy}>
              <Text style={styles.type}>{String(accommodation.type || "accommodation").replace("-", " ").toUpperCase()}</Text>
              <Text style={styles.title}>{accommodation.name}</Text>
            </View>
            <View style={styles.rating}><Star size={15} color="#D49A20" fill="#D49A20" /><Text style={styles.ratingText}>{Number(accommodation.averageRating || 0).toFixed(1)}</Text></View>
          </View>
          <View style={styles.locationRow}><MapPin size={15} color={colors.muted} /><Text style={styles.locationText}>{[location.address, location.city, location.lga, location.state].filter(Boolean).join(", ")}</Text></View>
          <View style={styles.pricePanel}>
            <Text style={styles.price}>{formatNaira(accommodation.pricePerNight)} <Text style={styles.perNight}>/ night</Text></Text>
            <Text style={styles.priceHint}>Final booking total includes the TripGuard service fee.</Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}><BedDouble size={18} color={colors.primary} /><Text style={styles.statText}>{accommodation.bedrooms ?? "—"} bedrooms</Text></View>
            <View style={styles.stat}><Bath size={18} color={colors.primary} /><Text style={styles.statText}>{accommodation.bathrooms ?? "—"} bathrooms</Text></View>
            <View style={styles.stat}><Users size={18} color={colors.primary} /><Text style={styles.statText}>{accommodation.maxGuests ?? "—"} guests</Text></View>
          </View>

          <Text style={styles.sectionTitle}>About this stay</Text>
          <Text style={styles.description}>{accommodation.description}</Text>

          {accommodation.amenities?.length ? (
            <>
              <Text style={styles.sectionTitle}>Amenities</Text>
              <View style={styles.amenities}>
                {accommodation.amenities.map((amenity) => {
                  const Icon = amenityIcons[String(amenity).toLowerCase()] || ShieldCheck;
                  return <View key={amenity} style={styles.amenity}><Icon size={16} color={colors.primary} /><Text style={styles.amenityText}>{amenity}</Text></View>;
                })}
              </View>
            </>
          ) : null}

          <Text style={styles.sectionTitle}>Check-in and check-out</Text>
          <View style={styles.checkTimes}>
            <Text style={styles.checkText}>Check-in: {accommodation.checkInTime || "14:00"}</Text>
            <Text style={styles.checkText}>Check-out: {accommodation.checkOutTime || "12:00"}</Text>
          </View>

          <Text style={styles.sectionTitle}>Hosted by</Text>
          <Text style={styles.hostName}>{[owner.firstName, owner.lastName].filter(Boolean).join(" ") || "TripGuard host"}</Text>
          <Text style={styles.hostSub}>Property listed on TripGuard</Text>

          <Text style={styles.sectionTitle}>Guest reviews</Text>
          {reviewsQuery.isLoading ? <ActivityIndicator color={colors.primary} /> : reviews.length ? reviews.slice(0, 5).map((review) => (
            <View key={review._id || review.id} style={styles.review}>
              <View style={styles.reviewTop}><Text style={styles.reviewName}>{review.user?.firstName || review.name || "Guest"}</Text><Text style={styles.reviewRating}>★ {review.rating || 0}/5</Text></View>
              <Text style={styles.reviewText}>{review.comment || review.review || ""}</Text>
            </View>
          )) : <Text style={styles.muted}>No reviews yet.</Text>}
        </View>
        <Footer />
      </ScrollView>
      <View style={styles.bottomBar}>
        <View><Text style={styles.bottomPrice}>{formatNaira(accommodation.pricePerNight)}</Text><Text style={styles.bottomLabel}>per night</Text></View>
        <Pressable style={styles.bookButton} onPress={() => router.push({ pathname: "/booking/[id]", params: { id: accommodation._id, slug: accommodation.slug } })}><Text style={styles.bookText}>Book this stay</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 24 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: colors.background, padding: 24 },
  loadingText: { color: colors.muted, fontSize: 13 },
  errorTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  link: { color: "#277765", fontWeight: "700" },
  imageContainer: { height: 285, backgroundColor: "#E8ECE9" },
  heroImage: { width: "100%", height: "100%" },
  imageFallback: { alignItems: "center", justifyContent: "center" },
  fallbackText: { color: colors.muted, fontWeight: "700" },
  backButton: { position: "absolute", top: 16, left: 16, backgroundColor: colors.white, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 20 },
  backText: { color: colors.primary, fontWeight: "800", fontSize: 12 },
  saveButton: { position: "absolute", right: 16, top: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  thumbnails: { paddingHorizontal: 16, paddingVertical: 12, gap: 9 },
  thumbnail: { width: 70, height: 55, borderRadius: 10, opacity: 0.65 },
  thumbnailActive: { opacity: 1, borderWidth: 2, borderColor: colors.primary },
  body: { paddingHorizontal: 19, paddingTop: 9 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  titleCopy: { flex: 1 },
  type: { color: "#397A69", fontSize: 10, fontWeight: "800", letterSpacing: 1.3 },
  title: { color: colors.text, fontSize: 25, lineHeight: 31, fontWeight: "800", marginTop: 6 },
  rating: { flexDirection: "row", alignItems: "center", gap: 4, paddingTop: 7 },
  ratingText: { color: colors.text, fontSize: 13, fontWeight: "800" },
  locationRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginTop: 11 },
  locationText: { flex: 1, color: colors.muted, fontSize: 12, lineHeight: 18 },
  pricePanel: { backgroundColor: colors.mintSoft, borderRadius: 15, padding: 15, marginTop: 19 },
  price: { color: colors.primary, fontSize: 20, fontWeight: "800" },
  perNight: { color: colors.muted, fontSize: 12, fontWeight: "500" },
  priceHint: { color: colors.muted, fontSize: 11, marginTop: 5 },
  stats: { flexDirection: "row", justifyContent: "space-between", backgroundColor: colors.white, borderRadius: 15, padding: 15, marginTop: 14, borderWidth: 1, borderColor: colors.border },
  stat: { alignItems: "center", gap: 6 },
  statText: { color: colors.text, fontSize: 10, fontWeight: "600" },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "800", marginTop: 24, marginBottom: 10 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 21 },
  amenities: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  amenity: { flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 11 },
  amenityText: { color: colors.text, fontSize: 11, textTransform: "capitalize" },
  checkTimes: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  checkText: { color: colors.text, fontSize: 12, backgroundColor: colors.white, padding: 11, borderRadius: 10 },
  hostName: { color: colors.text, fontWeight: "700", fontSize: 14 },
  hostSub: { color: colors.muted, fontSize: 11, marginTop: 4 },
  review: { backgroundColor: colors.white, borderRadius: 13, padding: 13, marginBottom: 9, borderWidth: 1, borderColor: colors.border },
  reviewTop: { flexDirection: "row", justifyContent: "space-between" },
  reviewName: { color: colors.text, fontWeight: "700", fontSize: 12 },
  reviewRating: { color: "#9B711D", fontWeight: "700", fontSize: 11 },
  reviewText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 7 },
  muted: { color: colors.muted, fontSize: 12 },
  bottomBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 13, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
  bottomPrice: { color: colors.primary, fontWeight: "800", fontSize: 16 },
  bottomLabel: { color: colors.muted, fontSize: 10 },
  bookButton: { backgroundColor: colors.primary, paddingHorizontal: 23, paddingVertical: 15, borderRadius: 13 },
  bookText: { color: colors.white, fontWeight: "800", fontSize: 13 },
});