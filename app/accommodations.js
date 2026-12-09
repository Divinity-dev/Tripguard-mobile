import { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, FlatList, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import * as Location from "expo-location";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react-native";
import AccommodationCard from "../src/components/AccommodationCard";
import Footer from "../src/components/Footer";
import LocationAutocomplete from "../src/components/LocationAutocomplete";
import { getStatesData } from "nigeria-state-lga-data";
import { getAccommodations, getSavedAccommodations, saveAccommodation, removeSavedAccommodation } from "../src/services/accommodationService";
import { colors } from "../src/theme/colors";

const types = ["", "hotel", "apartment", "short-let", "guest-house", "resort", "hostel", "villa", "other"];
const nigeriaStatesData = getStatesData();
const getLocationOptionValue = (item) => typeof item === "string" ? item : item?.name || "";

const Field = ({ label, value, onChangeText, placeholder, keyboardType = "default" }) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#9AA5A0"
      keyboardType={keyboardType}
      autoCapitalize="words"
      style={styles.input}
    />
  </View>
);

export default function AccommodationsScreen() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [lga, setLga] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [guests, setGuests] = useState("");
  const [typeIndex, setTypeIndex] = useState(0);
  const [sort, setSort] = useState("recommended");
  const [radius, setRadius] = useState("25");
  const [location, setLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "", state: "", city: "", lga: "", minPrice: "", maxPrice: "",
    guests: "", type: "", sort: "recommended", radius: "25", latitude: null, longitude: null,
  });

  const selectedStateRecord = useMemo(
    () => nigeriaStatesData.find((item) => item.name.toLowerCase() === state.toLowerCase()),
    [state]
  );
  const stateOptions = useMemo(() => nigeriaStatesData.map((item) => item.name), []);
  const cityOptions = useMemo(
    () => (selectedStateRecord?.towns || []).map(getLocationOptionValue).filter(Boolean),
    [selectedStateRecord]
  );
  const lgaOptions = useMemo(
    () => (selectedStateRecord?.lgas || []).map(getLocationOptionValue).filter(Boolean),
    [selectedStateRecord]
  );

  const handleStateChange = (value) => {
    setState(value);
    setCity("");
    setLga("");
  };

  const handleCityChange = (value) => {
    setCity(value);
    setLga("");
  };

  // Apply location changes immediately instead of waiting for an Apply button.
  useEffect(() => {
    setPage(1);
    setFilters((current) => ({
      ...current,
      state: state.trim(),
      city: city.trim(),
      lga: lga.trim(),
    }));
  }, [state, city, lga]);

  const params = useMemo(() => {
    const result = { page, limit: 12, sort: filters.sort };
    ["search", "state", "city", "lga"].forEach((key) => {
      if (filters[key]) result[key] = filters[key];
    });
    if (filters.minPrice) result.minPrice = Number(filters.minPrice);
    if (filters.maxPrice) result.maxPrice = Number(filters.maxPrice);
    if (filters.guests) result.guests = Number(filters.guests);
    if (filters.type) result.type = filters.type;
    if (filters.latitude !== null && filters.longitude !== null) {
      result.latitude = filters.latitude;
      result.longitude = filters.longitude;
      result.radius = Number(filters.radius);
    }
    return result;
  }, [filters, page]);

  const accommodationsQuery = useQuery({
    queryKey: ["accommodations", params],
    queryFn: () => getAccommodations(params),
  });

  const savedQuery = useQuery({
    queryKey: ["saved-accommodations"],
    queryFn: getSavedAccommodations,
    enabled: isAuthenticated,
    retry: false,
  });

  const savedIds = useMemo(
    () => new Set((savedQuery.data || []).map((item) => item.accommodation?._id || item.accommodation?.id).filter(Boolean)),
    [savedQuery.data]
  );

  const saveMutation = useMutation({
    mutationFn: ({ id, saved }) => saved ? removeSavedAccommodation(id) : saveAccommodation(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-accommodations"] }),
    onError: (error) => Alert.alert("Unable to save stay", error.response?.data?.message || "Please try again."),
  });

  const results = accommodationsQuery.data?.accommodations || [];
  const pagination = accommodationsQuery.data?.pagination;

  const applyFilters = () => {
    setPage(1);
    setFilters({
      search: search.trim(), state: state.trim(), city: city.trim(), lga: lga.trim(),
      minPrice, maxPrice, guests, type: types[typeIndex], sort, radius,
      latitude: location?.latitude ?? null, longitude: location?.longitude ?? null,
    });
  };

  const findNearby = async () => {
    setLocationMessage("");
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setLocationMessage("Location permission was not granted. You can still search by city.");
        return;
      }
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation({ latitude: current.coords.latitude, longitude: current.coords.longitude });
      setLocationMessage("Nearby search is ready. Apply filters to find stays around you.");
    } catch {
      setLocationMessage("Unable to get your location. Try searching by city instead.");
    }
  };

  const clearFilters = () => {
    setSearch(""); setState(""); setCity(""); setLga(""); setMinPrice(""); setMaxPrice("");
    setGuests(""); setTypeIndex(0); setSort("recommended"); setLocation(null); setRadius("25");
    setPage(1);
    setFilters({ search: "", state: "", city: "", lga: "", minPrice: "", maxPrice: "", guests: "", type: "", sort: "recommended", radius: "25", latitude: null, longitude: null });
  };

  const renderItem = ({ item }) => {
    const id = item._id || item.id;
    const saved = savedIds.has(id);
    return (
      <AccommodationCard
        accommodation={item}
        saved={saved}
        onPress={() => router.push({ pathname: "/accommodations/[slug]", params: { slug: item.slug } })}
        onSave={() => {
          if (!isAuthenticated) {
            router.push("/login");
            return;
          }
          saveMutation.mutate({ id, saved });
        }}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <FlatList
        ListHeaderComponent={
          <>
      <View style={styles.top}>
        <Pressable onPress={() => router.replace("/")} style={styles.back}><Text style={styles.backText}>‹  TripGuard</Text></Pressable>
        <Text style={styles.title}>Find your next stay</Text>
        <Text style={styles.subtitle}>Search accommodation across Nigeria.</Text>
        <View style={styles.searchRow}>
          <Search size={18} color={colors.muted} />
          <TextInput value={search} onChangeText={setSearch} placeholder="Search a place, city or state" placeholderTextColor="#9AA5A0" style={styles.searchInput} returnKeyType="search" onSubmitEditing={applyFilters} />
          {search ? <Pressable onPress={() => setSearch("")}><X size={17} color={colors.muted} /></Pressable> : null}
          <Pressable onPress={applyFilters} style={styles.searchButton}><Text style={styles.searchButtonText}>Search</Text></Pressable>
        </View>
        <View style={styles.actionRow}>
          <Pressable style={styles.filterButton} onPress={() => setShowFilters((current) => !current)}>
            <SlidersHorizontal size={16} color={colors.primary} />
            <Text style={styles.filterText}>{showFilters ? "Hide filters" : "Filters"}</Text>
          </Pressable>
          <Pressable style={styles.nearbyButton} onPress={findNearby}>
            <MapPin size={16} color={colors.primary} />
            <Text style={styles.filterText}>Find nearby</Text>
          </Pressable>
          <Pressable onPress={clearFilters}><Text style={styles.clearText}>Clear</Text></Pressable>
        </View>
        {locationMessage ? <Text style={styles.locationMessage}>{locationMessage}</Text> : null}
        <View style={styles.locationFilters}>
          <Text style={styles.locationHeading}>Search by location</Text>
          <View style={styles.filterGrid}>
            <LocationAutocomplete label="State" value={state} options={stateOptions} onSelect={handleStateChange} placeholder="Choose a state" />
            <LocationAutocomplete label="City" value={city} options={cityOptions} onSelect={handleCityChange} placeholder={state ? "Choose a city" : "Select a state first"} disabled={!state} />
            <LocationAutocomplete label="Local government (LGA)" value={lga} options={lgaOptions} onSelect={setLga} placeholder={state ? "Choose an LGA" : "Select a state first"} disabled={!state} />
          </View>
        </View>
        {showFilters ? (
          <View style={styles.filterPanel}>
            <View style={styles.filterGrid}>
              <Field label="Guests" value={guests} onChangeText={setGuests} placeholder="Any" keyboardType="number-pad" />
              <Field label="Minimum price (₦)" value={minPrice} onChangeText={setMinPrice} placeholder="No minimum" keyboardType="number-pad" />
              <Field label="Maximum price (₦)" value={maxPrice} onChangeText={setMaxPrice} placeholder="No maximum" keyboardType="number-pad" />
            </View>
            <Text style={styles.fieldLabel}>Accommodation type</Text>
            <View style={styles.chipRow}>
              {types.map((value, index) => (
                <Pressable key={value || "all"} onPress={() => setTypeIndex(index)} style={[styles.chip, typeIndex === index && styles.chipActive]}>
                  <Text style={[styles.chipText, typeIndex === index && styles.chipTextActive]}>{value ? value.replace("-", " ") : "All types"}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.fieldLabel}>Sort by</Text>
            <View style={styles.chipRow}>
              {[["recommended", "Recommended"], ["price-low", "Price: low"], ["price-high", "Price: high"], ["rating", "Top rated"]].map(([value, label]) => (
                <Pressable key={value} onPress={() => setSort(value)} style={[styles.chip, sort === value && styles.chipActive]}>
                  <Text style={[styles.chipText, sort === value && styles.chipTextActive]}>{label}</Text>
                </Pressable>
              ))}
            </View>
            <Field label="Nearby radius (km)" value={radius} onChangeText={setRadius} placeholder="25" keyboardType="number-pad" />
            <Pressable style={styles.applyButton} onPress={applyFilters}><Text style={styles.applyText}>Apply filters</Text></Pressable>
          </View>
        ) : null}
      </View>

            <Text style={styles.resultsTitle}>{pagination?.total ?? results.length} stays found</Text>
          </>
        }
        data={results}
        keyExtractor={(item) => item._id || item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          accommodationsQuery.isLoading ? <ActivityIndicator size="large" color={colors.primary} style={styles.loading} /> :
          accommodationsQuery.isError ? <Text style={styles.empty}>Unable to load stays. Pull down or try again.</Text> :
          <Text style={styles.empty}>No stays match these filters. Try another location or price range.</Text>
        }
        refreshing={accommodationsQuery.isRefetching}
        onRefresh={accommodationsQuery.refetch}
        ListFooterComponent={
          <View>
            {pagination?.totalPages > 1 ? (
              <View style={styles.pagination}>
                <Pressable disabled={page <= 1} onPress={() => setPage((current) => current - 1)} style={styles.pageButton}><Text style={styles.pageText}>Previous</Text></Pressable>
                <Text style={styles.pageLabel}>Page {page} of {pagination.totalPages}</Text>
                <Pressable disabled={!pagination.hasNextPage} onPress={() => setPage((current) => current + 1)} style={styles.pageButton}><Text style={styles.pageText}>Next</Text></Pressable>
              </View>
            ) : null}
            <View style={styles.footerBleed}><Footer /></View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  footerBleed: { marginHorizontal: -16 },
  top: { backgroundColor: colors.white, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { alignSelf: "flex-start", paddingVertical: 4 },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  title: { color: colors.text, fontSize: 25, fontWeight: "800", marginTop: 10 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, borderRadius: 14, paddingLeft: 12, paddingRight: 5, minHeight: 50, marginTop: 17 },
  searchInput: { flex: 1, color: colors.text, fontSize: 13, paddingVertical: 8 },
  searchButton: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 10 },
  searchButtonText: { color: colors.white, fontWeight: "800", fontSize: 12 },
  actionRow: { flexDirection: "row", alignItems: "center", gap: 17, marginTop: 13 },
  filterButton: { flexDirection: "row", alignItems: "center", gap: 6 },
  nearbyButton: { flexDirection: "row", alignItems: "center", gap: 6 },
  filterText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  clearText: { color: colors.muted, fontSize: 12, fontWeight: "700" },
  locationMessage: { color: "#277765", fontSize: 11, marginTop: 9 },
  locationFilters: { marginTop: 16, gap: 9 },
  locationHeading: { color: colors.text, fontSize: 13, fontWeight: "800" },
  filterPanel: { backgroundColor: colors.background, padding: 13, borderRadius: 15, marginTop: 13, gap: 12 },
  filterGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  field: { flexGrow: 1, flexBasis: "46%", gap: 5 },
  fieldLabel: { color: colors.text, fontSize: 11, fontWeight: "700" },
  input: { minHeight: 42, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10, color: colors.text, fontSize: 12 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: colors.white },
  chipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 10, textTransform: "capitalize", fontWeight: "600" },
  chipTextActive: { color: colors.primary },
  applyButton: { backgroundColor: colors.primary, borderRadius: 11, padding: 12, alignItems: "center" },
  applyText: { color: colors.white, fontSize: 12, fontWeight: "800" },
  list: { padding: 16, paddingBottom: 30 },
  resultsTitle: { color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 13 },
  loading: { marginTop: 50 },
  empty: { color: colors.muted, fontSize: 13, textAlign: "center", marginTop: 45, lineHeight: 20 },
  pagination: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 18 },
  pageButton: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  pageText: { color: colors.white, fontSize: 11, fontWeight: "700" },
  pageLabel: { color: colors.muted, fontSize: 12 },
});