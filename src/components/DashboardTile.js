import { Pressable, View, Text, StyleSheet } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { colors } from "../theme/colors";

export default function DashboardTile({ title, description, icon: Icon, onPress, count }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.tile}>
      <View style={styles.iconWrap}>{Icon ? <Icon size={19} color={colors.primary} /> : null}</View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {count !== undefined ? <Text style={styles.count}>{count}</Text> : null}
      <ChevronRight size={17} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { flexDirection: "row", alignItems: "center", gap: 11, padding: 13, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14 },
  iconWrap: { width: 39, height: 39, borderRadius: 12, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  title: { color: colors.text, fontSize: 12, fontWeight: "800" },
  description: { color: colors.muted, fontSize: 10, marginTop: 3 },
  count: { color: colors.primary, fontSize: 12, fontWeight: "800" },
});