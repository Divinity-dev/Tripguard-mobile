import { useMemo } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import {
  ShieldCheck,
  Compass,
  LayoutDashboard,
  CalendarDays,
  Heart,
  Star,
  Bell,
  UserRound,
  Building2,
  CreditCard,
  ChartNoAxesCombined,
  FileCheck2,
  MessageSquare,
  Mail,
  Settings,
  Info,
  Phone,
  LockKeyhole,
  LogIn,
  UserPlus,
  LogOut,
  X,
} from "lucide-react-native";
import { logoutUser } from "../store/authActions";
import { colors } from "../theme/colors";

const publicItems = [
  { label: "Explore stays", route: "/accommodations", Icon: Compass },
  { label: "About TripGuard", route: "/about", Icon: Info },
  { label: "Contact us", route: "/contact", Icon: Phone },
  { label: "Privacy policy", route: "/privacy", Icon: LockKeyhole },
];

const roleItems = {
  traveller: [
    { label: "My dashboard", route: "/traveller", Icon: LayoutDashboard },
    { label: "My bookings", route: "/traveller/bookings", Icon: CalendarDays },
    { label: "Saved stays", route: "/traveller/saved", Icon: Heart },
    { label: "My reviews", route: "/traveller/reviews", Icon: Star },
    { label: "Notifications", route: "/traveller/notifications", Icon: Bell },
    { label: "Profile & security", route: "/traveller/profile", Icon: UserRound },
  ],
  owner: [
    { label: "Owner dashboard", route: "/owner", Icon: LayoutDashboard },
    { label: "My properties", route: "/owner/properties", Icon: Building2 },
    { label: "Guest bookings", route: "/owner/bookings", Icon: CalendarDays },
    { label: "Reviews", route: "/owner/reviews", Icon: Star },
    { label: "Notifications", route: "/owner/notifications", Icon: Bell },
    { label: "Account & payouts", route: "/owner/account", Icon: CreditCard },
    { label: "Profile & security", route: "/owner/profile", Icon: UserRound },
  ],
  admin: [
    { label: "Admin dashboard", route: "/admin", Icon: LayoutDashboard },
    { label: "Users", route: "/admin/users", Icon: UserRound },
    { label: "Accommodations", route: "/admin/accommodations", Icon: Building2 },
    { label: "Bookings", route: "/admin/bookings", Icon: CalendarDays },
    { label: "Payments", route: "/admin/payments", Icon: CreditCard },
    { label: "Reports & analytics", route: "/admin/reports", Icon: ChartNoAxesCombined },
    { label: "Safety monitoring", route: "/admin/safety", Icon: ShieldCheck },
    { label: "Verifications", route: "/admin/verifications", Icon: FileCheck2 },
    { label: "Contact inbox", route: "/admin/contact-messages", Icon: MessageSquare },
    { label: "Email campaigns", route: "/admin/email-campaigns", Icon: Mail },
    { label: "Notifications", route: "/admin/notifications", Icon: Bell },
    { label: "Profile & security", route: "/admin/profile", Icon: Settings },
  ],
};

export default function AppMenu({ visible, onClose }) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const accountType = useMemo(() => {
    if (!isAuthenticated) return "guest";
    if (user?.role === "admin") return "admin";
    if (user?.role === "owner") return "owner";
    return "traveller";
  }, [isAuthenticated, user?.role]);

  const items = accountType === "guest"
    ? publicItems
    : [...roleItems[accountType], ...publicItems];

  const navigate = (route) => {
    onClose();
    router.push(route);
  };

  const handleLogout = async () => {
    onClose();
    await dispatch(logoutUser());
    router.replace("/");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close navigation menu" />
        <View style={styles.drawer}>
          <View style={styles.drawerHeader}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <ShieldCheck size={22} color={colors.primary} strokeWidth={2.5} />
              </View>
              <Text style={styles.brand}>Trip<Text style={styles.brandAccent}>Guard</Text></Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeButton} accessibilityRole="button" accessibilityLabel="Close menu">
              <X size={22} color={colors.white} />
            </Pressable>
          </View>

          <View style={styles.accountBlock}>
            <Text style={styles.accountEyebrow}>NAVIGATION</Text>
            <Text style={styles.accountTitle}>
              {accountType === "guest" ? "Welcome to TripGuard" : `Hello, ${user?.firstName || (accountType === "owner" ? "host" : accountType)}`}
            </Text>
            <Text style={styles.accountSubtitle}>
              {accountType === "guest" ? "Find a stay and travel with confidence." : `${accountType.charAt(0).toUpperCase() + accountType.slice(1)} account`}
            </Text>
          </View>

          <ScrollView style={styles.menuScroll} contentContainerStyle={styles.menuContent} showsVerticalScrollIndicator={false}>
            {items.map(({ label, route, Icon }) => (
              <Pressable key={route} onPress={() => navigate(route)} style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}>
                <Icon size={19} color={colors.primaryLight} />
                <Text style={styles.menuLabel}>{label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            {isAuthenticated ? (
              <Pressable onPress={handleLogout} style={styles.logoutButton}>
                <LogOut size={18} color={colors.danger} />
                <Text style={styles.logoutText}>Log out</Text>
              </Pressable>
            ) : (
              <View style={styles.authActions}>
                <Pressable onPress={() => navigate("/login")} style={styles.loginButton}>
                  <LogIn size={17} color={colors.primary} />
                  <Text style={styles.loginText}>Log in</Text>
                </Pressable>
                <Pressable onPress={() => navigate("/register")} style={styles.registerButton}>
                  <UserPlus size={17} color={colors.primary} />
                  <Text style={styles.registerText}>Create account</Text>
                </Pressable>
              </View>
            )}
            <Text style={styles.footerNote}>Travel with confidence.</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: "row", backgroundColor: "rgba(7, 22, 19, 0.52)" },
  backdrop: { ...StyleSheet.absoluteFillObject },
  drawer: {
    width: "84%",
    maxWidth: 360,
    height: "100%",
    paddingTop: 48,
    paddingBottom: 22,
    backgroundColor: colors.white,
    borderTopRightRadius: 22,
    borderBottomRightRadius: 22,
    overflow: "hidden",
  },
  drawerHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" },
  brand: { color: colors.white, fontSize: 21, fontWeight: "800", letterSpacing: -0.5 },
  brandAccent: { color: colors.mint },
  closeButton: { padding: 8, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.1)" },
  accountBlock: { backgroundColor: colors.primary, paddingHorizontal: 22, paddingBottom: 22 },
  accountEyebrow: { color: colors.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.6 },
  accountTitle: { color: colors.white, fontSize: 19, fontWeight: "800", marginTop: 8 },
  accountSubtitle: { color: "#C5D9D2", fontSize: 12, marginTop: 5 },
  menuScroll: { flex: 1 },
  menuContent: { paddingHorizontal: 14, paddingTop: 15, paddingBottom: 16 },
  menuItem: { minHeight: 48, borderRadius: 12, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 13 },
  menuItemPressed: { backgroundColor: colors.mintSoft },
  menuLabel: { color: colors.text, fontSize: 13, fontWeight: "600" },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 18, paddingTop: 14 },
  authActions: { gap: 9 },
  loginButton: { minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: colors.border, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  loginText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  registerButton: { minHeight: 44, borderRadius: 12, backgroundColor: colors.mint, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  registerText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  logoutButton: { minHeight: 44, borderRadius: 12, backgroundColor: "#FCEDEC", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  logoutText: { color: colors.danger, fontSize: 13, fontWeight: "800" },
  footerNote: { color: colors.muted, textAlign: "center", fontSize: 10, marginTop: 12 },
});
