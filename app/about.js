import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { ShieldCheck, SearchCheck, BellRing, HeartHandshake, CheckCircle2 } from "lucide-react-native";
import { colors } from "../src/theme/colors";

const features = [
  ["Find the right stay", "Discover hotels, apartments and short-let stays based on your preferred location and budget.", SearchCheck],
  ["Stay with confidence", "TripGuard is designed around traveller safety, helping you make more informed accommodation choices.", ShieldCheck],
  ["Keep someone informed", "Choose someone you trust and let them know where you are staying when you check in and check out.", BellRing],
  ["Travel with peace of mind", "Give someone you trust a simple way to know when you have arrived and when you have left.", HeartHandshake],
];

const values = [
  ["Safety first", "Travellers deserve more than a comfortable place to stay. They deserve peace of mind."],
  ["Simple by design", "Finding and booking accommodation should feel straightforward, clear and stress-free."],
  ["Built around trust", "TripGuard gives travellers a simple way to keep someone they trust informed."],
];

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Back</Text></Pressable>
      <View style={styles.hero}>
        <ShieldCheck size={28} color={colors.mint} />
        <Text style={styles.eyebrow}>TRAVEL WITH SOMEONE LOOKING OUT FOR YOU</Text>
        <Text style={styles.heroTitle}>More than a place to stay. <Text style={styles.mint}>A safer way to travel.</Text></Text>
        <Text style={styles.heroText}>TripGuard makes it easier to discover accommodation while giving you an additional layer of reassurance throughout your journey.</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.eyebrowDark}>ABOUT TRIPGUARD</Text>
        <Text style={styles.title}>We believe where you stay should feel safe.</Text>
        <Text style={styles.body}>Travelling should be exciting. Whether you are travelling for work, taking a holiday, visiting family or exploring somewhere new, choosing where to stay is an important part of the journey.</Text>
        <Text style={styles.body}>But finding a beautiful place to stay is only part of the experience. There is also reassurance in knowing someone you trust knows where you are.</Text>
        <Text style={styles.body}>That is why we built TripGuard — an accommodation platform designed to combine convenience with a safety-focused experience.</Text>
      </View>
      <View style={styles.mission}>
        <ShieldCheck size={27} color={colors.mint} />
        <Text style={styles.missionEyebrow}>OUR MISSION</Text>
        <Text style={styles.missionTitle}>Making accommodation booking feel safer.</Text>
        <Text style={styles.missionText}>Our mission is simple: help people find accommodation that fits their needs while giving them tools to travel with greater confidence.</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.eyebrowDark}>WHAT WE OFFER</Text>
        <Text style={styles.title}>Designed around the traveller.</Text>
        {features.map(([title, description, Icon]) => <View key={title} style={styles.feature}><View style={styles.featureIcon}><Icon size={20} color={colors.primary} /></View><View style={styles.featureCopy}><Text style={styles.featureTitle}>{title}</Text><Text style={styles.body}>{description}</Text></View></View>)}
      </View>
      <View style={styles.section}>
        <Text style={styles.eyebrowDark}>OUR VALUES</Text>
        {values.map(([title, description]) => <View key={title} style={styles.value}><CheckCircle2 size={17} color={colors.primary} /><View style={styles.featureCopy}><Text style={styles.featureTitle}>{title}</Text><Text style={styles.body}>{description}</Text></View></View>)}
      </View>
      <Pressable style={styles.button} onPress={() => router.push("/accommodations")}><Text style={styles.buttonText}>Explore accommodation</Text></Pressable>
      <Pressable onPress={() => router.push("/contact")} style={styles.contact}><Text style={styles.contactText}>Contact TripGuard</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingBottom: 30 },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", padding: 18 },
  hero: { backgroundColor: colors.primary, padding: 23, paddingTop: 28, paddingBottom: 35, gap: 13 },
  eyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.4 },
  heroTitle: { color: colors.white, fontSize: 32, lineHeight: 39, fontWeight: "800" },
  mint: { color: colors.mint },
  heroText: { color: "#D1E0DB", fontSize: 13, lineHeight: 21 },
  section: { padding: 22, gap: 13 },
  eyebrowDark: { color: "#397A69", fontSize: 9, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 23, lineHeight: 29, fontWeight: "800" },
  body: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  mission: { backgroundColor: colors.primary, padding: 23, gap: 11 },
  missionEyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.4 },
  missionTitle: { color: colors.white, fontSize: 23, lineHeight: 29, fontWeight: "800" },
  missionText: { color: "#D1E0DB", fontSize: 12, lineHeight: 20 },
  feature: { flexDirection: "row", gap: 12, alignItems: "flex-start", paddingVertical: 7 },
  featureIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  featureCopy: { flex: 1, gap: 4 },
  featureTitle: { color: colors.text, fontSize: 13, fontWeight: "800" },
  value: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 5 },
  button: { marginHorizontal: 22, backgroundColor: colors.primary, borderRadius: 13, padding: 15, alignItems: "center" },
  buttonText: { color: colors.white, fontSize: 12, fontWeight: "800" },
  contact: { alignSelf: "center", padding: 14 },
  contactText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});