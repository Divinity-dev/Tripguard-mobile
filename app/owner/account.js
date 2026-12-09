import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Landmark, ShieldCheck } from "lucide-react-native";
import { getNigerianBanks, getPaymentAccount, setupPaymentAccount, updatePaymentAccount } from "../../src/services/userService";
import { colors } from "../../src/theme/colors";
import PrimaryButton from "../../src/components/PrimaryButton";

export default function OwnerPaymentAccountScreen() {
  const client = useQueryClient();
  const [bankSearch, setBankSearch] = useState("");
  const [selectedBank, setSelectedBank] = useState(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState("");

  const banksQuery = useQuery({ queryKey: ["nigerian-banks"], queryFn: getNigerianBanks });
  const accountQuery = useQuery({ queryKey: ["owner-payment-account"], queryFn: getPaymentAccount });
  const paymentAccount = accountQuery.data?.paymentAccount;

  const banks = useMemo(() => (banksQuery.data || []).filter((bank) => bank.name.toLowerCase().includes(bankSearch.toLowerCase().trim())).slice(0, 12), [banksQuery.data, bankSearch]);

  const mutation = useMutation({
    mutationFn: () => {
      const payload = { bankCode: selectedBank.code, accountNumber: accountNumber.trim() };
      return paymentAccount ? updatePaymentAccount(payload) : setupPaymentAccount(payload);
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["owner-payment-account"] });
      Alert.alert("Payment account saved", "Your Paystack settlement account has been updated.");
      setAccountNumber("");
      setError("");
    },
    onError: (requestError) => setError(requestError.response?.data?.message || "Unable to save your bank account."),
  });

  const submit = () => {
    setError("");
    if (!selectedBank) {
      setError("Select your bank from the list.");
      return;
    }
    if (!/^\d{10}$/.test(accountNumber.trim())) {
      setError("Enter a valid 10-digit Nigerian bank account number.");
      return;
    }
    mutation.mutate();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  Owner dashboard</Text></Pressable>
      <View style={styles.icon}><Landmark size={24} color={colors.primary} /></View>
      <Text style={styles.title}>Settlement account</Text>
      <Text style={styles.subtitle}>Connect your Nigerian bank account so eligible booking payments can be settled to you through Paystack.</Text>

      {accountQuery.isLoading ? <ActivityIndicator color={colors.primary} /> : null}
      {paymentAccount ? (
        <View style={styles.accountCard}>
          <View style={styles.accountTop}><ShieldCheck size={18} color={colors.primary} /><Text style={styles.accountHeading}>Connected account</Text></View>
          <Text style={styles.accountName}>{paymentAccount.accountName || "Account name pending"}</Text>
          <Text style={styles.accountNumber}>{paymentAccount.accountNumber || "••••••••••"}</Text>
          <Text style={styles.accountBank}>{paymentAccount.bank || "Bank not available"}</Text>
          <Text style={styles.accountStatus}>Status: {paymentAccount.setupStatus || (paymentAccount.setupCompleted ? "completed" : "pending")}</Text>
        </View>
      ) : (
        <View style={styles.notice}><Text style={styles.noticeTitle}>No settlement account connected</Text><Text style={styles.noticeText}>Connect a bank account before your property can receive payments from bookings.</Text></View>
      )}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{paymentAccount ? "Update bank details" : "Add bank details"}</Text>
        <Text style={styles.label}>Find your bank</Text>
        <View style={styles.search}><Search size={15} color={colors.muted} /><TextInput value={bankSearch} onChangeText={setBankSearch} placeholder="Search Nigerian banks" placeholderTextColor="#9AA5A0" style={styles.searchInput} /></View>
        {banksQuery.isLoading ? <ActivityIndicator color={colors.primary} /> : null}
        <View style={styles.bankList}>
          {banks.map((bank) => (
            <Pressable key={bank.code} onPress={() => setSelectedBank(bank)} style={[styles.bankOption, selectedBank?.code === bank.code && styles.bankSelected]}>
              <Text style={[styles.bankName, selectedBank?.code === bank.code && styles.bankNameSelected]}>{bank.name}</Text>
              <Text style={styles.bankCode}>{selectedBank?.code === bank.code ? "Selected" : bank.code}</Text>
            </Pressable>
          ))}
        </View>
        {selectedBank ? <Text style={styles.selectedText}>Selected bank: {selectedBank.name}</Text> : null}
        <Text style={styles.label}>10-digit account number</Text>
        <TextInput value={accountNumber} onChangeText={setAccountNumber} placeholder="0123456789" placeholderTextColor="#9AA5A0" keyboardType="number-pad" maxLength={10} style={styles.input} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title={paymentAccount ? "Update settlement account" : "Connect settlement account"} onPress={submit} loading={mutation.isPending} disabled={!selectedBank || accountNumber.length !== 10} />
        <Text style={styles.helper}>Your account number is sent securely to TripGuard's backend for Paystack account resolution. Never share your bank PIN, card PIN or OTP.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 19, paddingBottom: 35, gap: 13 },
  back: { color: colors.primary, fontSize: 12, fontWeight: "800", marginBottom: 13 },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: -5 },
  accountCard: { backgroundColor: colors.primary, borderRadius: 16, padding: 16, gap: 7 },
  accountTop: { flexDirection: "row", alignItems: "center", gap: 7 },
  accountHeading: { color: colors.mint, fontSize: 11, fontWeight: "800" },
  accountName: { color: colors.white, fontSize: 16, fontWeight: "800", marginTop: 8 },
  accountNumber: { color: colors.mint, fontSize: 20, fontWeight: "800", letterSpacing: 2 },
  accountBank: { color: "#D4E5DF", fontSize: 11 },
  accountStatus: { color: "#D4E5DF", fontSize: 10, textTransform: "capitalize", marginTop: 4 },
  notice: { backgroundColor: "#FFF4D6", borderRadius: 13, padding: 13, gap: 5 },
  noticeTitle: { color: colors.warning, fontSize: 12, fontWeight: "800" },
  noticeText: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 15, gap: 12 },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  label: { color: colors.text, fontSize: 11, fontWeight: "700" },
  search: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 7, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12 },
  bankList: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, overflow: "hidden" },
  bankOption: { minHeight: 38, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: colors.border },
  bankSelected: { backgroundColor: colors.mintSoft },
  bankName: { color: colors.text, fontSize: 11 },
  bankNameSelected: { color: colors.primary, fontWeight: "800" },
  bankCode: { color: colors.muted, fontSize: 9 },
  selectedText: { color: colors.primary, fontSize: 10, fontWeight: "700" },
  input: { minHeight: 45, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, color: colors.text, fontSize: 13 },
  error: { color: colors.danger, fontSize: 11 },
  helper: { color: colors.muted, fontSize: 9, lineHeight: 14 },
});