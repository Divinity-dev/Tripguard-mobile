import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { ShieldCheck, Compass, Building2, Info, Mail, LockKeyhole, ArrowUpRight } from "lucide-react-native";
import { colors } from "../theme/colors";

const FooterLink = ({ label, onPress }) => (
  <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
    <Text style={styles.linkText}>{label}</Text>
    <ArrowUpRight size={12} color="#9BB5AC" />
  </Pressable>
);

export default function Footer() {
  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <View style={styles.brand}>
          <View style={styles.logo}><ShieldCheck size={23} color={colors.primary} /></View>
          <Text style={styles.brandName}>Trip<Text style={styles.brandAccent}>Guard</Text></Text>
        </View>
        <Text style={styles.description}>
          Find comfortable places to stay while keeping the people who matter most informed throughout your trip.
        </Text>

        <View style={styles.columns}>
          <View style={styles.column}>
            <Text style={styles.heading}>EXPLORE</Text>
            <FooterLink label="Home" onPress={() => router.replace("/")} />
            <FooterLink label="Explore stays" onPress={() => router.push("/accommodations")} />
            <FooterLink label="About us" onPress={() => router.push("/about")} />
            <FooterLink label="Privacy policy" onPress={() => router.push("/privacy")} />
          </View>
          <View style={styles.column}>
            <Text style={styles.heading}>FOR PROPERTY OWNERS</Text>
            <FooterLink label="List your property" onPress={() => router.push("/owner")} />
            <FooterLink label="Log in" onPress={() => router.push("/login")} />
            <FooterLink label="Get started" onPress={() => router.push("/register")} />
          </View>
          <View style={styles.column}>
            <Text style={styles.heading}>CONTACT</Text>
            <View style={styles.contactRow}>
              <Info size={16} color={colors.mint} />
              <Text style={styles.contactText}>Questions about a stay or your account?</Text>
            </View>
            <Pressable onPress={() => router.push("/contact")} style={styles.contactButton}>
              <Mail size={15} color={colors.primary} />
              <Text style={styles.contactButtonText}>Contact TripGuard</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.safety}>
          <View style={styles.safetyIcon}><ShieldCheck size={21} color={colors.mint} /></View>
          <View style={styles.safetyCopy}>
            <Text style={styles.safetyTitle}>Travel with peace of mind.</Text>
            <Text style={styles.safetyText}>TripGuard helps keep your loved ones informed about your stay.</Text>
          </View>
          <Pressable accessibilityRole="link" onPress={() => router.push("/about")} style={styles.learnMore}>
            <Text style={styles.learnMoreText}>Learn more</Text>
            <ArrowUpRight size={14} color={colors.mint} />
          </Pressable>
        </View>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.copyright}>© {new Date().getFullYear()} TripGuard. All rights reserved.</Text>
        <View style={styles.bottomLinks}>
          <LockKeyhole size={13} color="#8FA69E" />
          <Pressable onPress={() => router.push("/privacy")}><Text style={styles.bottomLink}>Privacy</Text></Pressable>
          <Pressable onPress={() => router.push("/contact")}><Text style={styles.bottomLink}>Contact</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#0B0F0E", marginTop: 28 },
  main: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 24 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" },
  brandName: { color: colors.white, fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  brandAccent: { color: colors.mint },
  description: { color: "#A5B2AD", fontSize: 12, lineHeight: 19, marginTop: 14, maxWidth: 420 },
  columns: { flexDirection: "row", flexWrap: "wrap", gap: 24, marginTop: 28 },
  column: { flexGrow: 1, flexBasis: "42%", gap: 13, minWidth: 135 },
  heading: { color: colors.white, fontSize: 10, fontWeight: "800", letterSpacing: 1.1, marginBottom: 2 },
  link: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
  linkText: { color: "#A5B2AD", fontSize: 11 },
  contactRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  contactText: { color: "#A5B2AD", fontSize: 11, lineHeight: 16, flex: 1 },
  contactButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", alignSelf: "flex-start", gap: 7, backgroundColor: colors.mint, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, marginTop: 3 },
  contactButtonText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
  safety: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 11, backgroundColor: "#142B26", borderWidth: 1, borderColor: "#31564C", borderRadius: 15, padding: 13, marginTop: 28 },
  safetyIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#23463C", alignItems: "center", justifyContent: "center" },
  safetyCopy: { flex: 1, minWidth: 150, gap: 4 },
  safetyTitle: { color: colors.white, fontSize: 12, fontWeight: "800" },
  safetyText: { color: "#A5B2AD", fontSize: 10, lineHeight: 15 },
  learnMore: { flexDirection: "row", alignItems: "center", gap: 3, paddingVertical: 6 },
  learnMoreText: { color: colors.mint, fontSize: 10, fontWeight: "700" },
  bottom: { borderTopWidth: 1, borderTopColor: "#29312E", paddingHorizontal: 20, paddingVertical: 17, gap: 12 },
  copyright: { color: "#7F8D87", fontSize: 10 },
  bottomLinks: { flexDirection: "row", alignItems: "center", gap: 12 },
  bottomLink: { color: "#9BA9A2", fontSize: 10 },
});
