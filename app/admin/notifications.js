import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, Trash2 } from "lucide-react-native";
import { getAdminNotifications, markAdminNotificationRead, markAllAdminNotificationsRead, deleteAdminNotification } from "../../src/services/notificationService";
import { colors } from "../../src/theme/colors";
import { formatDate } from "../../src/lib/formatters";

export default function AdminNotificationsScreen() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["admin-notifications"], queryFn: getAdminNotifications });
  const notifications = query.data?.notifications || [];
  const refresh = () => client.invalidateQueries({ queryKey: ["admin-notifications"] });
  const markOne = useMutation({ mutationFn: markAdminNotificationRead, onSuccess: refresh });
  const markAll = useMutation({ mutationFn: markAllAdminNotificationsRead, onSuccess: refresh });
  const remove = useMutation({ mutationFn: deleteAdminNotification, onSuccess: refresh });

  const clearOne = (id) => Alert.alert("Delete notification?", "This notification will be removed.", [
    { text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => remove.mutate(id) },
  ]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Admin dashboard</Text></Pressable><View style={styles.titleRow}><Text style={styles.title}>Notifications</Text><Text style={styles.unread}>{query.data?.unreadCount || 0} unread</Text></View><Pressable onPress={() => markAll.mutate()}><Text style={styles.action}>Mark all as read</Text></Pressable></View>
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? <ActivityIndicator color={colors.primary} size="large" style={styles.loading} /> : null}
        {!query.isLoading && notifications.length === 0 ? <Text style={styles.empty}>No platform notifications.</Text> : null}
        {notifications.map((item) => (
          <View key={item._id} style={[styles.card, !item.isRead && styles.unreadCard]}>
            <View style={styles.cardTop}><View style={styles.icon}><Bell size={16} color={colors.primary} /></View><View style={styles.copy}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.date}>{formatDate(item.createdAt)}</Text></View></View>
            <Text style={styles.message}>{item.message}</Text>
            {item.accommodation?.name ? <Text style={styles.meta}>Property: {item.accommodation.name}</Text> : null}
            {item.booking?.bookingReference ? <Text style={styles.meta}>Booking: {item.booking.bookingReference}</Text> : null}
            <View style={styles.actions}>{!item.isRead ? <Pressable style={styles.read} onPress={() => markOne.mutate(item._id)}><Check size={13} color={colors.primary} /><Text style={styles.action}>Mark read</Text></Pressable> : null}<Pressable onPress={() => clearOne(item._id)}><Trash2 size={14} color={colors.danger} /></Pressable></View>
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
  unread: { color: colors.primary, backgroundColor: colors.mintSoft, padding: 7, borderRadius: 12, fontSize: 10, fontWeight: "800" },
  action: { color: "#277765", fontSize: 10, fontWeight: "800" },
  content: { padding: 15, paddingBottom: 30 },
  loading: { marginTop: 45 },
  empty: { color: colors.muted, textAlign: "center", marginTop: 45, fontSize: 12 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, marginBottom: 10, gap: 9 },
  unreadCard: { borderColor: "#A5DCCB" },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 9 },
  icon: { width: 35, height: 35, borderRadius: 11, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  date: { color: colors.muted, fontSize: 9, marginTop: 3 },
  message: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  meta: { color: colors.muted, fontSize: 10 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  read: { flexDirection: "row", alignItems: "center", gap: 5 },
});