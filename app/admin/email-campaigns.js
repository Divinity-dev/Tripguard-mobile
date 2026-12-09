import { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { Mail, Users } from "lucide-react-native";
import { sendAdminEmail } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import PrimaryButton from "../../src/components/PrimaryButton";

export default function AdminEmailCampaignScreen() {
  const [audience, setAudience] = useState("everyone");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: () => sendAdminEmail({ audience, subject: subject.trim(), message: message.trim() }),
    onSuccess: (data) => {
      setResult(data);
      setError("");
      Alert.alert("Campaign completed", `${data.sentCount || 0} emails sent; ${data.failedCount || 0} failed.`);
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to send email campaign."),
  });

  const submit = () => {
    if (!subject.trim() || !message.trim()) {
      setError("Enter an email subject and message.");
      return;
    }
    Alert.alert("Send email campaign?", "This will email all active users in the selected audience.", [
      { text: "Review again", style: "cancel" },
      { text: "Send campaign", onPress: () => mutation.mutate() },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable>
      <View style={styles.icon}><Mail size={24} color={colors.primary} /></View>
      <Text style={styles.title}>Email campaigns</Text>
      <Text style={styles.subtitle}>Send platform updates to active travellers and property owners.</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Choose audience</Text>
        {[
          ["everyone", "Everyone", "Active travellers and property owners"],
          ["travellers", "Travellers", "Active traveller accounts"],
          ["owners", "Property owners", "Active property owner accounts"],
        ].map(([value, title, description]) => (
          <Pressable key={value} onPress={() => setAudience(value)} style={[styles.audience, audience === value && styles.audienceActive]}>
            <View style={styles.radio}>{audience === value ? <View style={styles.radioSelected} /> : null}</View>
            <View style={styles.audienceCopy}><Text style={styles.audienceTitle}>{title}</Text><Text style={styles.audienceDescription}>{description}</Text></View>
          </Pressable>
        ))}
        <Text style={styles.label}>Subject</Text>
        <TextInput value={subject} onChangeText={setSubject} placeholder="Email subject" placeholderTextColor="#9AA5A0" style={styles.input} />
        <Text style={styles.label}>Message</Text>
        <TextInput value={message} onChangeText={setMessage} placeholder="Write your message. New lines are supported." placeholderTextColor="#9AA5A0" multiline style={styles.messageInput} />
        <Text style={styles.helper}>The backend sends the message through the configured TripGuard email service. Only active accounts are included.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="Send email campaign" onPress={submit} loading={mutation.isPending} disabled={!subject.trim() || !message.trim()} />
      </View>

      {result ? <View style={styles.result}><Text style={styles.resultTitle}>Last campaign result</Text><Text style={styles.resultText}>Recipients: {result.totalRecipients}</Text><Text style={styles.resultText}>Sent: {result.sentCount}</Text><Text style={styles.resultText}>Failed: {result.failedCount}</Text></View> : null}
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
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 15, gap: 12 },
  label: { color: colors.text, fontSize: 11, fontWeight: "800" },
  audience: { flexDirection: "row", alignItems: "center", gap: 10, padding: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  audienceActive: { borderColor: colors.primary, backgroundColor: colors.mintSoft },
  radio: { width: 17, height: 17, borderRadius: 9, borderWidth: 1.5, borderColor: colors.primary, alignItems: "center", justifyContent: "center" },
  radioSelected: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
  audienceCopy: { flex: 1, gap: 3 },
  audienceTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  audienceDescription: { color: colors.muted, fontSize: 10 },
  input: { minHeight: 45, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, color: colors.text, fontSize: 12 },
  messageInput: { minHeight: 160, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, color: colors.text, fontSize: 12, textAlignVertical: "top" },
  helper: { color: colors.muted, fontSize: 9, lineHeight: 14 },
  error: { color: colors.danger, fontSize: 11 },
  result: { backgroundColor: colors.mintSoft, borderRadius: 14, padding: 14, gap: 5 },
  resultTitle: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  resultText: { color: colors.primary, fontSize: 11 },
});