import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { ShieldCheck, LockKeyhole, Database, UserCheck } from "lucide-react-native";
import { colors } from "../src/theme/colors";

const sections = [
  ["01. Information we collect", "We may collect information you provide when creating an account, searching for accommodation, making a booking or contacting us. This may include your name, email address, phone number, account details, booking dates and accommodation information."],
  ["02. Trusted contact information", "If you use TripGuard's safety notification feature, we collect the name and email address of the trusted contact you provide. This information is used to send relevant check-in and check-out notifications. Only provide details for someone you are comfortable receiving those messages."],
  ["03. Payments", "Payments are processed through third-party payment providers. TripGuard may receive transaction references, amounts, dates and payment status to confirm bookings, support accounting and respond to payment enquiries. Full card details are handled by the payment processor."],
  ["04. How information is used", "We use information to create and manage accounts, process accommodation bookings and payments, send booking and safety updates, provide customer support, improve the platform, prevent fraud and comply with applicable legal obligations."],
  ["05. Information sharing", "We do not sell your personal information. We may share relevant information with accommodation providers, payment processors, email providers, hosting providers and other trusted services when needed to operate TripGuard or provide services you request."],
  ["06. Data security", "We take reasonable technical and organisational measures to protect personal information against unauthorised access, alteration, disclosure or destruction. No internet transmission or storage method can be guaranteed completely secure."],
  ["07. Data retention", "We retain information for as long as reasonably necessary to provide services, maintain transaction records, resolve disputes, enforce agreements and comply with applicable legal requirements. Information may be deleted or anonymised when no longer required."],
  ["08. Cookies and similar technologies", "The TripGuard website may use cookies to keep users signed in, remember preferences, improve functionality, understand platform usage and enhance security. Disabling certain cookies may affect website features."],
  ["09. Your privacy rights", "Depending on applicable law, you may have the right to request access to, correction of or deletion of certain personal information, and to object to or restrict certain processing. Contact TripGuard to make a request."],
  ["10. Children and third-party services", "TripGuard is not intended to knowingly collect personal information from children who cannot use the service under applicable law. Third-party services used for payments, email, hosting and analytics may process information under their own privacy policies."],
  ["11. Changes to this policy", "We may update this Privacy Policy to reflect changes in our services, technology, legal requirements or business practices. Review this page periodically for updates."],
];

export default function PrivacyScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Back</Text></Pressable>
      <View style={styles.hero}><ShieldCheck size={25} color={colors.mint} /><Text style={styles.eyebrow}>TRIPGUARD PRIVACY</Text><Text style={styles.title}>Your information matters.</Text><Text style={styles.heroText}>This policy explains what information TripGuard may collect, how it is used and the choices available to you.</Text><Text style={styles.updated}>Last reviewed: December 2026</Text></View>
      <View style={styles.highlights}>
        <View style={styles.highlight}><LockKeyhole size={19} color={colors.primary} /><Text style={styles.highlightTitle}>Protected</Text><Text style={styles.highlightText}>Reasonable safeguards for your information.</Text></View>
        <View style={styles.highlight}><Database size={19} color={colors.primary} /><Text style={styles.highlightTitle}>Purposeful</Text><Text style={styles.highlightText}>Information is used to provide and improve the service.</Text></View>
        <View style={styles.highlight}><UserCheck size={19} color={colors.primary} /><Text style={styles.highlightTitle}>Your rights</Text><Text style={styles.highlightText}>You can contact us about your personal data.</Text></View>
      </View>
      {sections.map(([title, body]) => <View key={title} style={styles.section}><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.body}>{body}</Text></View>)}
      <View style={styles.contact}><Text style={styles.contactTitle}>Privacy questions?</Text><Text style={styles.body}>Contact TripGuard if you have a question or want to make a privacy request.</Text><Pressable onPress={() => router.push("/contact")}><Text style={styles.link}>Contact us</Text></Pressable></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 30 },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", padding: 18 },
  hero: { backgroundColor: colors.primary, padding: 22, gap: 12 },
  eyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: colors.white, fontSize: 28, lineHeight: 34, fontWeight: "800" },
  heroText: { color: "#D1E0DB", fontSize: 12, lineHeight: 19 },
  updated: { color: "#B9CEC6", fontSize: 10, marginTop: 4 },
  highlights: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 14 },
  highlight: { flexGrow: 1, flexBasis: "30%", backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10, gap: 5 },
  highlightTitle: { color: colors.text, fontSize: 10, fontWeight: "800" },
  highlightText: { color: colors.muted, fontSize: 9, lineHeight: 13 },
  section: { backgroundColor: colors.white, marginHorizontal: 14, marginBottom: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, gap: 7 },
  sectionTitle: { color: colors.text, fontSize: 13, fontWeight: "800" },
  body: { color: colors.muted, fontSize: 11, lineHeight: 18 },
  contact: { margin: 14, padding: 16, borderRadius: 13, backgroundColor: colors.mintSoft, gap: 8 },
  contactTitle: { color: colors.primary, fontSize: 14, fontWeight: "800" },
  link: { color: colors.primary, fontSize: 11, fontWeight: "800", paddingTop: 4 },
});