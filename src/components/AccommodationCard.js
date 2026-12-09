import { Image, View, Text, StyleSheet, Pressable } from "react-native";
import { Heart, MapPin, Star, Users } from "lucide-react-native";
import { colors } from "../theme/colors";
import { formatNaira } from "../lib/formatters";

export default function AccommodationCard({ accommodation, saved = false, onSave, onPress, showSaveButton = true }) {
  const firstImage = accommodation.images?.[0];
  const image = (typeof firstImage === "string" ? firstImage : firstImage?.url) || accommodation.image;
  const location = [accommodation.location?.city, accommodation.location?.state].filter(Boolean).join(", ");

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        <Pressable accessibilityRole="button" accessibilityLabel={`View ${accommodation.name}`} onPress={onPress} style={styles.cardPressable}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.image, styles.imagePlaceholder]}>
              <Text style={styles.placeholderText}>TripGuard stay</Text>
            </View>
          )}
          <View style={styles.details}>
            <View style={styles.titleRow}>
              <Text numberOfLines={1} style={styles.name}>{accommodation.name}</Text>
              <View style={styles.rating}>
                <Star size={13} color="#D49A20" fill="#D49A20" />
                <Text style={styles.ratingText}>{Number(accommodation.averageRating || 0).toFixed(1)}</Text>
              </View>
            </View>
            <View style={styles.location}>
              <MapPin size={13} color={colors.muted} />
              <Text numberOfLines={1} style={styles.locationText}>{location || "Location unavailable"}</Text>
            </View>
            <View style={styles.footer}>
              <Text style={styles.price}>{formatNaira(accommodation.pricePerNight)} <Text style={styles.perNight}>/ night</Text></Text>
              <View style={styles.guests}>
                <Users size={13} color={colors.muted} />
                <Text style={styles.guestsText}>{accommodation.maxGuests || "—"} guests</Text>
              </View>
            </View>
          </View>
        </Pressable>
        {showSaveButton ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? "Remove from saved stays" : "Save this stay"}
            onPress={onSave}
            style={styles.heart}
            hitSlop={8}
          >
            <Heart size={19} color={saved ? colors.danger : colors.primary} fill={saved ? colors.danger : "transparent"} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: "hidden", marginBottom: 16 },
  imageWrap: { backgroundColor: "#E8ECE9" },
  cardPressable: { width: "100%" },
  image: { width: "100%", height: 190 },
  imagePlaceholder: { alignItems: "center", justifyContent: "center" },
  placeholderText: { color: colors.muted, fontWeight: "700" },
  heart: { position: "absolute", right: 13, top: 13, width: 38, height: 38, borderRadius: 19, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  details: { padding: 15 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { flex: 1, color: colors.text, fontSize: 16, fontWeight: "800" },
  rating: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { color: colors.text, fontSize: 12, fontWeight: "700" },
  location: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 8 },
  locationText: { flex: 1, color: colors.muted, fontSize: 12 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 },
  price: { color: colors.primary, fontSize: 15, fontWeight: "800" },
  perNight: { color: colors.muted, fontSize: 11, fontWeight: "500" },
  guests: { flexDirection: "row", alignItems: "center", gap: 5 },
  guestsText: { color: colors.muted, fontSize: 11 },
});
