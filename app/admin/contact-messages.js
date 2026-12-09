import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, MessageSquare, Send, Trash2 } from "lucide-react-native";
import { getAdminContactMessages, updateAdminContactMessage, deleteAdminContactMessage } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";

const statuses = ["all", "unread", "in-progress", "resolved"];

export default function AdminContactMessagesScreen() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [responses, setResponses] = useState({});
  const query = useQuery({ queryKey: ["admin-contact-messages"], queryFn: getAdminContactMessages });
  const refresh = () => client.invalidateQueries({ queryKey: ["admin-contact-messages"] });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminContactMessage(id, payload),
    onSuccess: refresh,
    onError: (error) => Alert.alert("Unable to update message", error.response?.data?.message || "Please try again."),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminContactMessage,
    onSuccess: refresh,
    onError: (error) => Alert.alert("Unable to delete message", error.response?.data?.message || "Please try again."),
  });

  const rows = useMemo(() => (query.data || []).filter((item) => {
    const statusMatch = filter === "all" || item.status === filter;
    const text = [item.name, item.email, item.subject, item.message].filter(Boolean).join(" ").toLowerCase();
    return statusMatch && text.includes(search.toLowerCase().trim());
  }), [query.data, filter, search]);

  const confirmDelete = (item) => Alert.alert("Delete contact message?", "This message will be permanently removed.", [
    { text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => deleteMutation.mutate(item._id) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable>
        <Text style={styles.title}>Contact inbox</Text>
        <View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search name, email or message" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{statuses.map((value) => <Pressable key={value} onPress={() => setFilter(value)} style={[styles.chip, filter === value && styles.chipActive]}><Text style={[styles.chipText, filter === value && styles.chipTextActive]}>{value === "all" ? "All" : value}</Text></Pressable>)}</ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No contact messages found.</Text> : null}
        {rows.map((item) => (
          <View key={item._id} style={styles.card}>
            <View style={styles.cardTop}><View style={styles.icon}><MessageSquare size={16} color={colors.primary} /></View><View style={styles.copy}><Text style={styles.name}>{item.name}</Text><Text style={styles.email}>{item.email}</Text></View><Text style={styles.status}>{item.status}</Text></View>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.message}>{item.message}</Text>
            <Text style={styles.date}>{formatDate(item.createdAt)} · Priority: {item.priority}</Text>
            {item.response ? <View style={styles.previousResponse}><Text style={styles.responseLabel}>Saved response</Text><Text style={styles.responseText}>{item.response}</Text></View> : null}
            <Text style={styles.label}>Response / internal reply</Text>
            <TextInput value={responses[item._id] ?? item.response ?? ""} onChangeText={(value) => setResponses((current) => ({ ...current, [item._id]: value }))} placeholder="Write a response..." placeholderTextColor="#9AA5A0" multiline style={styles.responseInput} />
            <View style={styles.actionRow}>
              <Pressable style={styles.action} onPress={() => updateMutation.mutate({ id: item._id, payload: { status: "in-progress" } })}><Text style={styles.actionText}>In progress</Text></Pressable>
              <Pressable style={styles.action} onPress={() => updateMutation.mutate({ id: item._id, payload: { status: "resolved" } })}><Text style={styles.actionText}>Resolve</Text></Pressable>
              <Pressable style={styles.send} onPress={() => {
                const response = (responses[item._id] ?? item.response ?? "").trim();
                if (!response) { Alert.alert("Enter a response", "Write a response before saving."); return; }
                updateMutation.mutate({ id: item._id, payload: { response, status: "in-progress" } });
              }}><Send size={13} color={colors.white} /><Text style={styles.sendText}>Save response</Text></Pressable>
              <Pressable onPress={() => confirmDelete(item)}><Trash2 size={14} color={colors.danger} /></Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 17, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14 },
  search: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 10, marginTop: 13 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  filters: { gap: 7, paddingTop: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: colors.background },
  chipActive: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 10, textTransform: "capitalize", fontWeight: "700" },
  chipTextActive: { color: colors.primary },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 45 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, marginBottom: 11, gap: 9 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 9 },
  icon: { width: 35, height: 35, borderRadius: 11, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  name: { color: colors.text, fontSize: 12, fontWeight: "800" },
  email: { color: colors.muted, fontSize: 9, marginTop: 3 },
  status: { color: colors.primary, fontSize: 9, fontWeight: "800", textTransform: "capitalize" },
  subject: { color: colors.primary, fontSize: 11, fontWeight: "800", textTransform: "capitalize" },
  message: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  date: { color: colors.muted, fontSize: 9 },
  previousResponse: { backgroundColor: colors.mintSoft, padding: 10, borderRadius: 9, gap: 4 },
  responseLabel: { color: colors.primary, fontSize: 9, fontWeight: "800" },
  responseText: { color: colors.primary, fontSize: 10, lineHeight: 15 },
  label: { color: colors.text, fontSize: 10, fontWeight: "800" },
  responseInput: { minHeight: 70, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 10, color: colors.text, fontSize: 11, textAlignVertical: "top" },
  actionRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7 },
  action: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 7 },
  actionText: { color: colors.primary, fontSize: 9, fontWeight: "800" },
  send: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 7 },
  sendText: { color: colors.white, fontSize: 9, fontWeight: "800" },
});