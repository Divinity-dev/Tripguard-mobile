import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, Trash2 } from "lucide-react-native";
import { getNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification, clearNotifications } from "../../src/services/notificationService";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";

export default function TravellerNotificationsScreen() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["notifications"], queryFn: getNotifications });
  const notifications = query.data?.notifications || [];
  const refresh = () => client.invalidateQueries({ queryKey: ["notifications"] });

  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refresh });
  const removeOne = useMutation({ mutationFn: deleteNotification, onSuccess: refresh });
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh });
  const clearAll = useMutation({ mutationFn: clearNotifications, onSuccess: refresh });

  const handleClear = () => Alert.alert("Clear all notifications?", "This will remove your notification history.", [
    { text: "Cancel", style: "cancel" }, { text: "Clear all", style: "destructive", onPress: () => clearAll.mutate() },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Dashboard</Text></Pressable>
        <View style={styles.titleRow}><Text style={styles.title}>Notifications</Text><Text style={styles.unread}>{query.data?.unreadCount || 0} unread</Text></View>
        <View style={styles.actions}>
          <Pressable onPress={() => markAll.mutate()} disabled={!notifications.some((item) => !item.isRead)}><Text style={styles.actionText}>Mark all read</Text></Pressable>
          <Pressable onPress={handleClear} disabled={!notifications.length}><Text style={styles.clearText}>Clear all</Text></Pressable>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && notifications.length === 0 ? <Text style={styles.empty}>You are all caught up. New booking and payment updates will appear here.</Text> : null}
        {notifications.map((item) => (
          <View key={item._id} style={[styles.card, !item.isRead && styles.unreadCard]}>
            <View style={styles.cardTop}><View style={styles.icon}><Bell size={17} color={colors.primary} /></View><View style={styles.copy}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.date}>{formatDate(item.createdAt)}</Text></View></View>
            <Text style={styles.message}>{item.message}</Text>
            <View style={styles.cardActions}>
              {!item.isRead ? <Pressable style={styles.smallAction} onPress={() => markOne.mutate(item._id)}><Check size={13} color={colors.primary} /><Text style={styles.smallText}>Mark read</Text></Pressable> : null}
              {item.booking?._id ? <Pressable onPress={() => router.push({ pathname: "/traveller/bookings/[id]", params: { id: item.booking._id } })}><Text style={styles.smallText}>View booking</Text></Pressable> : null}
              <Pressable onPress={() => removeOne.mutate(item._id)}><Trash2 size={14} color={colors.danger} /></Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.white, padding: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 13 },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  unread: { color: colors.primary, fontSize: 10, fontWeight: "800", backgroundColor: colors.mintSoft, padding: 7, borderRadius: 12 },
  actions: { flexDirection: "row", gap: 18, marginTop: 12 },
  actionText: { color: "#277765", fontSize: 11, fontWeight: "800" },
  clearText: { color: colors.danger, fontSize: 11, fontWeight: "800" },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, textAlign: "center", marginTop: 50, fontSize: 12, lineHeight: 20, paddingHorizontal: 20 },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 10, gap: 10 },
  unreadCard: { borderColor: "#A5DCCB", backgroundColor: "#FBFFFD" },
  cardTop: { flexDirection: "row", gap: 10, alignItems: "center" },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  date: { color: colors.muted, fontSize: 9, marginTop: 3 },
  message: { color: colors.muted, fontSize: 11, lineHeight: 18 },
  cardActions: { flexDirection: "row", alignItems: "center", gap: 15, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 9 },
  smallAction: { flexDirection: "row", alignItems: "center", gap: 4 },
  smallText: { color: "#277765", fontSize: 10, fontWeight: "800" },
});