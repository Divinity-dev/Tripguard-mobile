import { useState } from "react";
import { View, Text, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, resendVerificationEmail } from "../src/store/authActions";
import FormField from "../src/components/FormField";
import PrimaryButton from "../src/components/PrimaryButton";
import { colors } from "../src/theme/colors";

export default function RegisterScreen() {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.auth.isLoading);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", password: "", role: "user",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleRegister = async () => {
    setError("");
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.password) {
      setError("Please complete your name, email and password.");
      return;
    }
    if (form.password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return;
    }

    try {
      await dispatch(registerUser({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim().toLowerCase() }));
      setSuccess(true);
    } catch (registerError) {
      setError(registerError.message);
    }
  };

  const handleResend = async () => {
    try {
      await resendVerificationEmail(form.email.trim().toLowerCase());
      setResendMessage("Verification email sent. Please check your inbox.");
    } catch (requestError) {
      setResendMessage(requestError.response?.data?.message || "Unable to resend verification email.");
    }
  };

  if (success) {
    return (
      <View style={styles.successScreen}>
        <View style={styles.successIcon}><Text style={styles.check}>✓</Text></View>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>We created your TripGuard account. Follow the verification link sent to {form.email} before logging in.</Text>
        <PrimaryButton title="Resend verification email" onPress={handleResend} />
        {resendMessage ? <Text style={styles.notice}>{resendMessage}</Text> : null}
        <Pressable onPress={() => router.replace("/login")} style={styles.loginLink}>
          <Text style={styles.link}>Go to login</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.replace("/")} style={styles.back}>
          <Text style={styles.backText}>‹  Back to TripGuard</Text>
        </Pressable>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>GET STARTED</Text>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Join TripGuard and make your next stay easier to manage.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.nameRow}>
            <View style={styles.nameField}><FormField label="First name" value={form.firstName} onChangeText={(v) => update("firstName", v)} placeholder="First name" autoCapitalize="words" /></View>
            <View style={styles.nameField}><FormField label="Last name" value={form.lastName} onChangeText={(v) => update("lastName", v)} placeholder="Last name" autoCapitalize="words" /></View>
          </View>
          <FormField label="Email address" value={form.email} onChangeText={(v) => update("email", v)} placeholder="you@example.com" keyboardType="email-address" autoComplete="email" />
          <FormField label="Phone number (optional)" value={form.phone} onChangeText={(v) => update("phone", v)} placeholder="080..." keyboardType="phone-pad" />
          <FormField label="Password" value={form.password} onChangeText={(v) => update("password", v)} placeholder="At least 6 characters" secureTextEntry autoComplete="new-password" />
          <Text style={styles.roleLabel}>I want to use TripGuard as</Text>
          <View style={styles.roleRow}>
            <Pressable onPress={() => update("role", "user")} style={[styles.roleOption, form.role === "user" && styles.roleSelected]}>
              <Text style={[styles.roleText, form.role === "user" && styles.roleTextSelected]}>Traveller</Text>
            </Pressable>
            <Pressable onPress={() => update("role", "owner")} style={[styles.roleOption, form.role === "owner" && styles.roleSelected]}>
              <Text style={[styles.roleText, form.role === "owner" && styles.roleTextSelected]}>Property owner</Text>
            </Pressable>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton title="Create account" onPress={handleRegister} loading={loading} />
        </View>

        <View style={styles.bottom}>
          <Text style={styles.bottomText}>Already have an account?</Text>
          <Pressable onPress={() => router.replace("/login")}><Text style={styles.link}> Log in</Text></Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 24, paddingTop: 18 },
  back: { paddingVertical: 10, alignSelf: "flex-start" },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  header: { marginTop: 30, marginBottom: 22 },
  eyebrow: { color: "#397A69", fontSize: 11, fontWeight: "800", letterSpacing: 1.7 },
  title: { color: colors.text, fontSize: 29, lineHeight: 36, fontWeight: "800", marginTop: 10 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8 },
  form: { backgroundColor: colors.white, padding: 18, borderRadius: 20, gap: 16, borderWidth: 1, borderColor: colors.border },
  nameRow: { flexDirection: "row", gap: 10 },
  nameField: { flex: 1 },
  roleLabel: { color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: -8 },
  roleRow: { flexDirection: "row", gap: 10 },
  roleOption: { flex: 1, minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  roleSelected: { backgroundColor: colors.mintSoft, borderColor: colors.primary },
  roleText: { color: colors.muted, fontSize: 13, fontWeight: "700" },
  roleTextSelected: { color: colors.primary },
  error: { color: colors.danger, fontSize: 13 },
  bottom: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  bottomText: { color: colors.muted, fontSize: 13 },
  link: { color: "#277765", fontSize: 13, fontWeight: "700" },
  successScreen: { flex: 1, backgroundColor: colors.background, justifyContent: "center", padding: 28, gap: 16 },
  successIcon: { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.mintSoft, alignItems: "center", justifyContent: "center" },
  check: { color: colors.primary, fontSize: 32, fontWeight: "800" },
  notice: { color: "#277765", fontSize: 13, lineHeight: 19 },
  loginLink: { alignItems: "center", padding: 12 },
});