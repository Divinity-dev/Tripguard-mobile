import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, UserRound, ShieldCheck, ShieldOff } from "lucide-react-native";
import { getAdminUsers, updateAdminUserStatus } from "../../src/services/dashboardService";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";

export default function AdminUsersScreen() {
  const client = useQueryClient();
  const currentUser = useSelector((state) => state.auth.user);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const query = useQuery({ queryKey: ["admin-users"], queryFn: getAdminUsers });
  const mutation = useMutation({
    mutationFn: ({ id, isActive }) => updateAdminUserStatus(id, isActive),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin-users"] }),
    onError: (error) => Alert.alert("Unable to update account", error.response?.data?.message || "Please try again."),
  });

  const rows = useMemo(() => (query.data || []).filter((user) => {
    const roleMatch = role === "all" || user.role === role;
    const name = [user.firstName, user.lastName, user.email].filter(Boolean).join(" ").toLowerCase();
    return roleMatch && name.includes(search.toLowerCase().trim());
  }), [query.data, role, search]);

  const toggle = (user) => {
    if (user._id === currentUser?._id) { Alert.alert("Action not allowed", "You cannot deactivate your own administrator account."); return; }
    Alert.alert(user.isActive ? "Deactivate account?" : "Activate account?", `${user.firstName} ${user.lastName}`, [
    { text: "Cancel", style: "cancel" },
    { text: user.isActive ? "Deactivate" : "Activate", style: user.isActive ? "destructive" : "default", onPress: () => mutation.mutate({ id: user._id, isActive: !user.isActive }) },
  ]);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><Text style={styles.title}>User management</Text><View style={styles.search}><Search size={16} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search name or email" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{["all", "user", "owner", "admin"].map((value) => <Pressable key={value} onPress={() => setRole(value)} style={[styles.chip, role === value && styles.chipActive]}><Text style={[styles.chipText, role === value && styles.chipTextActive]}>{value === "all" ? "All roles" : value}</Text></Pressable>)}</ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && rows.length === 0 ? <Text style={styles.empty}>No matching users found.</Text> : null}
        {rows.map((user) => (
          <View key={user._id} style={styles.card}>
            <View style={styles.cardTop}><View style={styles.avatar}><UserRound size={18} color={colors.primary} /></View><View style={styles.copy}><Text style={styles.name}>{user.firstName} {user.lastName}</Text><Text style={styles.email}>{user.email}</Text></View><Text style={[styles.status, user.isActive ? styles.active : styles.inactive]}>{user.isActive ? "Active" : "Inactive"}</Text></View>
            <View style={styles.meta}><Text style={styles.role}>{user.role}</Text><Text style={styles.date}>Joined {formatDate(user.createdAt)}</Text></View>
            <Pressable style={styles.viewDetails} onPress={() => router.push({ pathname: "/admin/users/[id]", params: { id: user._id } })}><Text style={styles.viewDetailsText}>View details</Text></Pressable>
            <Pressable style={[styles.toggle, user.isActive ? styles.deactivate : styles.activate]} onPress={() => toggle(user)} disabled={mutation.isPending || user._id === currentUser?._id}><>{user.isActive ? <ShieldOff size={14} color={colors.danger} /> : <ShieldCheck size={14} color={colors.primary} />}<Text style={[styles.toggleText, user.isActive ? styles.deactivateText : styles.activateText]}>{user.isActive ? "Deactivate account" : "Activate account"}</Text></></Pressable>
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
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, marginBottom: 10, gap: 10 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 9 },
  avatar: { width: 37, height: 37, borderRadius: 12, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  name: { color: colors.text, fontSize: 12, fontWeight: "800" },
  email: { color: colors.muted, fontSize: 10, marginTop: 3 },
  status: { fontSize: 9, fontWeight: "800", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, overflow: "hidden" },
  active: { color: colors.primary, backgroundColor: colors.mintSoft },
  inactive: { color: colors.danger, backgroundColor: "#FCE9E7" },
  meta: { flexDirection: "row", justifyContent: "space-between" },
  role: { color: colors.primary, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  date: { color: colors.muted, fontSize: 9 },
  viewDetails: { alignSelf: "flex-start", paddingVertical: 5 },
  viewDetailsText: { color: "#277765", fontSize: 10, fontWeight: "800" },
  toggle: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 7 },
  deactivate: { },
  activate: { },
  toggleText: { fontSize: 10, fontWeight: "800" },
  deactivateText: { color: colors.danger },
  activateText: { color: colors.primary },
});