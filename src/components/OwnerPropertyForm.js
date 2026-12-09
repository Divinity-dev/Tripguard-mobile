import { useEffect, useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, Image, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { ImagePlus, MapPin, X } from "lucide-react-native";
import FormField from "./FormField";
import PrimaryButton from "./PrimaryButton";
import { colors } from "../theme/colors";
import { getOwnerProperty, createOwnerProperty, updateOwnerProperty } from "../services/dashboardService";
import { uploadPropertyImage } from "../services/cloudinaryService";

const propertyTypes = ["hotel", "apartment", "short-let", "guest-house", "resort", "hostel", "villa", "other"];

const initialForm = {
  name: "", description: "", type: "hotel", pricePerNight: "", state: "", city: "", lga: "", address: "",
  bedrooms: "", bathrooms: "", maxGuests: "", amenities: "", checkInTime: "14:00", checkOutTime: "12:00", propertyWebsite: "",
  latitude: "", longitude: "",
};

export default function OwnerPropertyForm({ propertyId }) {
  const client = useQueryClient();
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [localAssets, setLocalAssets] = useState([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const propertyQuery = useQuery({
    queryKey: ["owner-property", propertyId],
    queryFn: () => getOwnerProperty(propertyId),
    enabled: Boolean(propertyId),
  });

  useEffect(() => {
    const property = propertyQuery.data;
    if (!property) return;
    setForm({
      name: property.name || "",
      description: property.description || "",
      type: property.type || "hotel",
      pricePerNight: String(property.pricePerNight || ""),
      state: property.location?.state || "",
      city: property.location?.city || "",
      lga: property.location?.lga || "",
      address: property.location?.address || "",
      bedrooms: String(property.bedrooms ?? ""),
      bathrooms: String(property.bathrooms ?? ""),
      maxGuests: String(property.maxGuests ?? ""),
      amenities: (property.amenities || []).join(", "),
      checkInTime: property.checkInTime || "14:00",
      checkOutTime: property.checkOutTime || "12:00",
      propertyWebsite: property.propertyWebsite || "",
      latitude: property.location?.coordinates?.latitude != null ? String(property.location.coordinates.latitude) : "",
      longitude: property.location?.coordinates?.longitude != null ? String(property.location.coordinates.longitude) : "",
    });
    setImages(property.images || []);
  }, [propertyQuery.data]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const chooseImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Photo access needed", "Allow TripGuard to access your selected photos to add property images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 10 - images.length - localAssets.length),
      quality: 0.82,
    });
    if (!result.canceled) {
      setLocalAssets((current) => [...current, ...result.assets].slice(0, 10 - images.length));
    }
  };

  const removeExistingImage = (index) => setImages((current) => current.filter((_, i) => i !== index));
  const removeLocalImage = (index) => setLocalAssets((current) => current.filter((_, i) => i !== index));

  const useCurrentLocation = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Location permission denied", "You can enter the property address manually.");
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      update("latitude", String(position.coords.latitude));
      update("longitude", String(position.coords.longitude));
      Alert.alert("Location saved", "The current coordinates will be attached to this property listing.");
    } catch {
      Alert.alert("Unable to get location", "Enter the property address and try again later.");
    }
  };

  const mutation = useMutation({
    mutationFn: async () => {
      setUploading(true);
      let uploaded = [];
      for (const asset of localAssets) {
        uploaded.push(await uploadPropertyImage(asset));
      }
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        type: form.type,
        images: [...images, ...uploaded],
        pricePerNight: Number(form.pricePerNight),
        location: {
          state: form.state.trim(),
          city: form.city.trim(),
          lga: form.lga.trim(),
          address: form.address.trim(),
          coordinates: form.latitude && form.longitude
            ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
            : undefined,
        },
        amenities: form.amenities.split(",").map((value) => value.trim()).filter(Boolean),
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        maxGuests: form.maxGuests ? Number(form.maxGuests) : undefined,
        checkInTime: form.checkInTime.trim(),
        checkOutTime: form.checkOutTime.trim(),
        propertyWebsite: form.propertyWebsite.trim(),
      };
      return propertyId ? updateOwnerProperty(propertyId, payload) : createOwnerProperty(payload);
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["owner-properties"] });
      client.invalidateQueries({ queryKey: ["owner-dashboard"] });
      Alert.alert("Property saved", propertyId ? "Your accommodation has been updated." : "Your accommodation has been added to TripGuard.");
      router.replace("/owner/properties");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || requestError.message || "Unable to save property."),
    onSettled: () => setUploading(false),
  });

  const submit = () => {
    setError("");
    if (!form.name.trim() || !form.description.trim() || !form.pricePerNight || !form.state.trim() || !form.city.trim() || !form.lga.trim() || !form.address.trim()) {
      setError("Complete all required fields before saving.");
      return;
    }
    if (images.length + localAssets.length === 0) {
      setError("Add at least one property photo.");
      return;
    }
    if (!Number.isFinite(Number(form.pricePerNight)) || Number(form.pricePerNight) <= 0) {
      setError("Enter a valid nightly price.");
      return;
    }
    mutation.mutate();
  };

  if (propertyId && propertyQuery.isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.helper}>Loading property details...</Text></View>;
  }

  const isBusy = mutation.isPending || uploading;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  My properties</Text></Pressable>
      <Text style={styles.title}>{propertyId ? "Edit property" : "Add a property"}</Text>
      <Text style={styles.subtitle}>Provide accurate details so travellers know what to expect.</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Property information</Text>
        <FormField label="Property name *" value={form.name} onChangeText={(v) => update("name", v)} placeholder="e.g. Palmview Apartments" autoCapitalize="words" />
        <Text style={styles.label}>Accommodation type *</Text>
        <View style={styles.chips}>{propertyTypes.map((type) => <Pressable key={type} onPress={() => update("type", type)} style={[styles.chip, form.type === type && styles.chipActive]}><Text style={[styles.chipText, form.type === type && styles.chipTextActive]}>{type.replace("-", " ")}</Text></Pressable>)}</View>
        <Text style={styles.label}>Description *</Text>
        <TextInput value={form.description} onChangeText={(v) => update("description", v)} placeholder="Describe the property, rooms and what makes it suitable for guests." placeholderTextColor="#9AA5A0" multiline style={styles.multiline} />
        <FormField label="Price per night (₦) *" value={form.pricePerNight} onChangeText={(v) => update("pricePerNight", v)} placeholder="e.g. 45000" keyboardType="numeric" />
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}><Text style={styles.sectionTitle}>Property photos *</Text><Text style={styles.helper}>{images.length + localAssets.length}/10</Text></View>
        <View style={styles.imageGrid}>
          {images.map((uri, index) => <View key={uri + index} style={styles.imageItem}><Image source={{ uri }} style={styles.image} /><Pressable style={styles.removeImage} onPress={() => removeExistingImage(index)}><X size={13} color={colors.white} /></Pressable></View>)}
          {localAssets.map((asset, index) => <View key={asset.assetId || asset.uri} style={styles.imageItem}><Image source={{ uri: asset.uri }} style={styles.image} /><Pressable style={styles.removeImage} onPress={() => removeLocalImage(index)}><X size={13} color={colors.white} /></Pressable></View>)}
          <Pressable style={styles.addImage} onPress={chooseImages}><ImagePlus size={23} color={colors.primary} /><Text style={styles.addImageText}>Add photos</Text></Pressable>
        </View>
        <Text style={styles.helper}>Images are uploaded to your configured Cloudinary unsigned upload preset.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Location</Text>
        <FormField label="State *" value={form.state} onChangeText={(v) => update("state", v)} placeholder="e.g. Edo" autoCapitalize="words" />
        <FormField label="City *" value={form.city} onChangeText={(v) => update("city", v)} placeholder="e.g. Benin City" autoCapitalize="words" />
        <FormField label="Local government area *" value={form.lga} onChangeText={(v) => update("lga", v)} placeholder="e.g. Oredo" autoCapitalize="words" />
        <FormField label="Full street address *" value={form.address} onChangeText={(v) => update("address", v)} placeholder="Street, area and landmark" autoCapitalize="words" />
        <Pressable style={styles.locationButton} onPress={useCurrentLocation}><MapPin size={16} color={colors.primary} /><Text style={styles.locationText}>Use current GPS coordinates</Text></Pressable>
        <View style={styles.row}>
          <View style={styles.half}><FormField label="Latitude" value={form.latitude} onChangeText={(v) => update("latitude", v)} placeholder="Optional" keyboardType="decimal-pad" /></View>
          <View style={styles.half}><FormField label="Longitude" value={form.longitude} onChangeText={(v) => update("longitude", v)} placeholder="Optional" keyboardType="decimal-pad" /></View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Guest capacity and amenities</Text>
        <View style={styles.row}>
          <View style={styles.half}><FormField label="Bedrooms" value={form.bedrooms} onChangeText={(v) => update("bedrooms", v)} placeholder="e.g. 2" keyboardType="number-pad" /></View>
          <View style={styles.half}><FormField label="Bathrooms" value={form.bathrooms} onChangeText={(v) => update("bathrooms", v)} placeholder="e.g. 2" keyboardType="number-pad" /></View>
        </View>
        <FormField label="Maximum guests" value={form.maxGuests} onChangeText={(v) => update("maxGuests", v)} placeholder="e.g. 4" keyboardType="number-pad" />
        <Text style={styles.label}>Amenities (comma separated)</Text>
        <TextInput value={form.amenities} onChangeText={(v) => update("amenities", v)} placeholder="Wi-Fi, parking, kitchen, swimming pool" placeholderTextColor="#9AA5A0" multiline style={styles.multilineSmall} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Check-in and additional details</Text>
        <View style={styles.row}>
          <View style={styles.half}><FormField label="Check-in time" value={form.checkInTime} onChangeText={(v) => update("checkInTime", v)} placeholder="14:00" /></View>
          <View style={styles.half}><FormField label="Check-out time" value={form.checkOutTime} onChangeText={(v) => update("checkOutTime", v)} placeholder="12:00" /></View>
        </View>
        <FormField label="Property website (optional)" value={form.propertyWebsite} onChangeText={(v) => update("propertyWebsite", v)} placeholder="https://example.com" keyboardType="url" />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={isBusy ? "Saving property..." : propertyId ? "Save changes" : "Add property"} onPress={submit} loading={isBusy} />
      {isBusy ? <Text style={styles.helper}>Uploading images and saving property details. Keep the app open.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, paddingBottom: 35, gap: 13 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: colors.background },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 10 },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: -7, marginBottom: 4 },
  card: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 15, gap: 13 },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  label: { color: colors.text, fontSize: 11, fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: colors.background },
  chipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 10, textTransform: "capitalize", fontWeight: "600" },
  chipTextActive: { color: colors.primary, fontWeight: "800" },
  multiline: { minHeight: 110, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 12, color: colors.text, fontSize: 12, textAlignVertical: "top" },
  multilineSmall: { minHeight: 75, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 12, color: colors.text, fontSize: 12, textAlignVertical: "top" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  imageGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  imageItem: { width: "30%", aspectRatio: 1, borderRadius: 11, overflow: "hidden", position: "relative" },
  image: { width: "100%", height: "100%" },
  removeImage: { position: "absolute", top: 5, right: 5, width: 24, height: 24, borderRadius: 12, backgroundColor: "#173C37", alignItems: "center", justifyContent: "center" },
  addImage: { width: "30%", aspectRatio: 1, borderWidth: 1, borderStyle: "dashed", borderColor: colors.primary, borderRadius: 11, alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.mintSoft },
  addImageText: { color: colors.primary, fontSize: 10, fontWeight: "800" },
  helper: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  locationButton: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.mintSoft, padding: 11, borderRadius: 10 },
  locationText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
  row: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18 },
});