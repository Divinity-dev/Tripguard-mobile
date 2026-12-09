import { View, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

export default function StatCard({ label, value, icon: Icon, compact = false }) {
  return (
    <View style={[styles.card, compact && styles.compact]}>
      {Icon ? <View style={styles.iconWrap}><Icon size={17} color={colors.primary} /></View> : null}
      <Text style={styles.value}>{value ?? "—"}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, flexBasis: "44%", minHeight: 105, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 13, gap: 6 },
  compact: { minHeight: 80 },
  iconWrap: { width: 31, height: 31, borderRadius: 10, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  value: { color: colors.primary, fontSize: 21, fontWeight: "800" },
  label: { color: colors.muted, fontSize: 10, fontWeight: "600" },
});