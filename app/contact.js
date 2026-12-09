import { useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react-native";
import FormField from "../src/components/FormField";
import PrimaryButton from "../src/components/PrimaryButton";
import { sendContactMessage } from "../src/services/contactService";
import { colors } from "../src/theme/colors";

const subjects = ["general", "booking", "payment", "account", "safety", "other"];

export default function ContactScreen() {
  const [form, setForm] = useState({ name: "", email: "", subject: "general", message: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const mutation = useMutation({
    mutationFn: sendContactMessage,
    onSuccess: (data) => {
      setSuccess(data.message || "Your message has been sent successfully.");
      setForm({ name: "", email: "", subject: "general", message: "" });
      setError("");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to send your message."),
  });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Back</Text></Pressable>
      <View style={styles.icon}><MessageCircle size={24} color={colors.primary} /></View>
      <Text style={styles.title}>Contact TripGuard</Text>
      <Text style={styles.subtitle}>Questions about bookings, payments, your account or safety? Send us a message.</Text>
      <View style={styles.card}>
        <FormField label="Your name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} placeholder="Full name" autoCapitalize="words" />
        <FormField label="Email address" value={form.email} onChangeText={(value) => setForm((current) => ({ ...current, email: value }))} placeholder="you@example.com" keyboardType="email-address" />
        <Text style={styles.label}>What is your message about?</Text>
        <View style={styles.subjects}>{subjects.map((subject) => <Pressable key={subject} onPress={() => setForm((current) => ({ ...current, subject }))} style={[styles.subject, form.subject === subject && styles.subjectActive]}><Text style={[styles.subjectText, form.subject === subject && styles.subjectTextActive]}>{subject}</Text></Pressable>)}</View>
        <Text style={styles.label}>Message</Text>
        <TextInput value={form.message} onChangeText={(value) => setForm((current) => ({ ...current, message: value }))} placeholder="How can we help?" placeholderTextColor="#9AA5A0" multiline style={styles.messageInput} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {success ? <Text style={styles.success}>{success}</Text> : null}
        <PrimaryButton title="Send message" onPress={() => mutation.mutate({ ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), message: form.message.trim() })} loading={mutation.isPending} disabled={!form.name.trim() || !form.email.trim() || !form.message.trim()} />
      </View>
      <View style={styles.note}><ShieldCheck size={16} color={colors.primary} /><Text style={styles.noteText}>Please do not include passwords, card details, PINs or one-time passwords in your message.</Text></View>
      <Pressable onPress={() => router.push("/about")} style={styles.footerLink}><Text style={styles.link}>About TripGuard</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 19, paddingBottom: 35, gap: 13 },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 12 },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: -5 },
  card: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 15, gap: 13 },
  label: { color: colors.text, fontSize: 11, fontWeight: "800" },
  subjects: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  subject: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 7 },
  subjectActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  subjectText: { color: colors.muted, fontSize: 10, textTransform: "capitalize", fontWeight: "700" },
  subjectTextActive: { color: colors.primary },
  messageInput: { minHeight: 135, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 12, color: colors.text, fontSize: 12, textAlignVertical: "top" },
  error: { color: colors.danger, fontSize: 11 },
  success: { color: "#277765", fontSize: 11, lineHeight: 16 },
  note: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: colors.mintSoft, borderRadius: 12, padding: 12 },
  noteText: { flex: 1, color: colors.primary, fontSize: 10, lineHeight: 15 },
  footerLink: { alignSelf: "center", padding: 12 },
  link: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});