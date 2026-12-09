import { useEffect } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { router } from "expo-router";
import { ShieldCheck, MapPin, Heart, CalendarCheck } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../src/theme/colors";

const highlights = [
  {
    Icon: MapPin,
    title: "Find stays that fit",
    description: "Discover accommodation by city, price and your travel needs.",
  },
  {
    Icon: ShieldCheck,
    title: "Travel with confidence",
    description: "Keep safety and important trip details close at hand.",
  },
  {
    Icon: Heart,
    title: "Save your favourites",
    description: "Keep the places you love in one convenient list.",
  },
  {
    Icon: CalendarCheck,
    title: "Manage your bookings",
    description: "View reservations and payment details from your phone.",
  },
];

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <ShieldCheck color={colors.primary} size={25} strokeWidth={2.5} />
          </View>
          <Text style={styles.brand}>
            Trip<Text style={styles.brandAccent}>Guard</Text>
          </Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>TRAVEL WITH CONFIDENCE</Text>
          <Text style={styles.heading}>Your next stay, with peace of mind.</Text>
          <Text style={styles.subtitle}>
            Discover places to stay, manage your trips and make safer travel
            decisions with TripGuard.
          </Text>

          <Pressable
            accessibilityRole="button"
            style={styles.primaryButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.primaryButtonText}>Log in</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={styles.secondaryButton}
            onPress={() => router.push("/register")}
          >
            <Text style={styles.secondaryButtonText}>Create an account</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={styles.exploreButton}
            onPress={() => router.push("/accommodations")}
          >
            <Text style={styles.exploreText}>Explore stays without signing in</Text>
          </Pressable>
        </View>

        <View style={styles.highlights}>
          <Text style={styles.sectionTitle}>Everything you need for a better trip</Text>
          {highlights.map(({ Icon, title, description }) => (
            <View key={title} style={styles.highlightCard}>
              <View style={styles.iconWrap}>
                <Icon size={21} color={colors.primary} />
              </View>
              <View style={styles.highlightCopy}>
                <Text style={styles.highlightTitle}>{title}</Text>
                <Text style={styles.highlightDescription}>{description}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.footer}>© {new Date().getFullYear()} TripGuard</Text>
        <View style={styles.footerLinks}>
          <Pressable onPress={() => router.push("/about")}><Text style={styles.footerLink}>About</Text></Pressable>
          <Pressable onPress={() => router.push("/contact")}><Text style={styles.footerLink}>Contact</Text></Pressable>
          <Pressable onPress={() => router.push("/privacy")}><Text style={styles.footerLink}>Privacy</Text></Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.primary },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 28 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    width: 42, height: 42, borderRadius: 13, backgroundColor: colors.mint,
    alignItems: "center", justifyContent: "center",
  },
  brand: { color: colors.white, fontSize: 22, fontWeight: "800", letterSpacing: -0.6 },
  brandAccent: { color: colors.mint },
  hero: { paddingTop: 48, paddingBottom: 34 },
  eyebrow: { color: colors.mint, fontSize: 11, fontWeight: "800", letterSpacing: 2 },
  heading: { color: colors.white, fontSize: 37, lineHeight: 44, fontWeight: "800", marginTop: 14 },
  subtitle: { color: "#D2E2DD", fontSize: 15, lineHeight: 24, marginTop: 14, marginBottom: 28 },
  primaryButton: {
    minHeight: 54, borderRadius: 15, backgroundColor: colors.mint,
    alignItems: "center", justifyContent: "center",
  },
  primaryButtonText: { color: colors.primary, fontSize: 15, fontWeight: "800" },
  secondaryButton: {
    minHeight: 54, borderRadius: 15, borderWidth: 1, borderColor: "#6A8B83",
    alignItems: "center", justifyContent: "center", marginTop: 12,
  },
  secondaryButtonText: { color: colors.white, fontSize: 15, fontWeight: "700" },
  exploreButton: { alignItems: "center", paddingVertical: 17 },
  exploreText: { color: "#C4DAD3", fontSize: 13, fontWeight: "600" },
  highlights: { backgroundColor: colors.white, borderRadius: 22, padding: 20, gap: 17 },
  sectionTitle: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: "800", marginBottom: 3 },
  highlightCard: { flexDirection: "row", alignItems: "flex-start", gap: 13 },
  iconWrap: {
    width: 42, height: 42, borderRadius: 13, backgroundColor: colors.mintSoft,
    alignItems: "center", justifyContent: "center",
  },
  highlightCopy: { flex: 1, paddingTop: 2 },
  highlightTitle: { color: colors.text, fontSize: 14, fontWeight: "700" },
  highlightDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  footer: { color: "#A9C4BB", textAlign: "center", fontSize: 11, marginTop: 24 },
  footerLinks: { flexDirection: "row", justifyContent: "center", gap: 20, marginTop: 12 },
  footerLink: { color: "#C4DAD3", fontSize: 10, fontWeight: "700" },
});