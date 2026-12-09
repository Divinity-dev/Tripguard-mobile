import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ChevronDown, Search, X } from "lucide-react-native";
import { colors } from "../theme/colors";

export default function LocationAutocomplete({
  label,
  value,
  options = [],
  onSelect,
  placeholder,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return options;

    return options.filter((option) =>
      String(option).toLowerCase().includes(normalizedQuery)
    );
  }, [options, query]);

  const openPicker = () => {
    if (disabled) return;
    setQuery("");
    setVisible(true);
  };

  const closePicker = () => {
    setVisible(false);
    setQuery("");
  };

  const selectOption = (option) => {
    onSelect(option);
    closePicker();
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Choose ${label.toLowerCase()}`}
        disabled={disabled}
        onPress={openPicker}
        style={[styles.select, disabled && styles.selectDisabled]}
      >
        <Text
          numberOfLines={1}
          style={[styles.value, !value && styles.placeholder]}
        >
          {value || placeholder}
        </Text>
        <ChevronDown size={17} color={disabled ? "#AAB2AE" : colors.muted} />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closePicker}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close location suggestions"
            onPress={closePicker}
            style={styles.backdrop}
          />
          <View style={styles.modalPanel}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Choose {label.toLowerCase()}</Text>
                <Text style={styles.modalSubtitle}>
                  Search and select from the suggestions.
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={closePicker}
                style={styles.closeButton}
              >
                <X size={19} color={colors.primary} />
              </Pressable>
            </View>

            <View style={styles.searchBox}>
              <Search size={17} color={colors.muted} />
              <TextInput
                autoFocus
                value={query}
                onChangeText={setQuery}
                placeholder={`Search ${label.toLowerCase()}...`}
                placeholderTextColor="#9AA5A0"
                autoCapitalize="words"
                autoCorrect={false}
                style={styles.searchInput}
              />
              {query ? (
                <Pressable onPress={() => setQuery("")} hitSlop={8}>
                  <X size={16} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => String(item)}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator
              style={styles.optionsList}
              renderItem={({ item }) => {
                const selected = item === value;
                return (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => selectOption(item)}
                    style={[styles.option, selected && styles.optionSelected]}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {item}
                    </Text>
                    {selected ? <Text style={styles.selectedMark}>Selected</Text> : null}
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.empty}>No matching suggestions. Try another spelling.</Text>
              }
            />
            <Text style={styles.resultCount}>
              {filteredOptions.length} {filteredOptions.length === 1 ? "option" : "options"}
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexGrow: 1, flexBasis: "46%", gap: 5 },
  label: { color: colors.text, fontSize: 11, fontWeight: "700" },
  select: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
  },
  selectDisabled: { backgroundColor: "#ECEEEA", borderColor: "#E2E6E2" },
  value: { flex: 1, color: colors.text, fontSize: 12 },
  placeholder: { color: "#9AA5A0" },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "rgba(7, 17, 15, 0.55)",
  },
  backdrop: { ...StyleSheet.absoluteFillObject },
  modalPanel: {
    width: "100%",
    width: "100%",
    maxWidth: 480,
    height: "78%",
    maxHeight: "78%",
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 17,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
  modalSubtitle: { color: colors.muted, fontSize: 11, marginTop: 4 },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    paddingHorizontal: 11,
    backgroundColor: colors.background,
  },
  searchInput: { flex: 1, minWidth: 0, color: colors.text, fontSize: 13, paddingVertical: 9 },
  optionsList: { flex: 1, minHeight: 0, marginTop: 10 },
  option: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
  },
  optionSelected: { backgroundColor: colors.mintSoft, borderRadius: 9 },
  optionText: { color: colors.text, fontSize: 13 },
  optionTextSelected: { color: colors.primary, fontWeight: "800" },
  selectedMark: { color: colors.primary, fontSize: 10, fontWeight: "700" },
  empty: { color: colors.muted, fontSize: 12, textAlign: "center", paddingVertical: 25 },
  resultCount: { color: colors.muted, fontSize: 10, textAlign: "right", marginTop: 8 },
});
