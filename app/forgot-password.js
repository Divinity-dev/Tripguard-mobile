import { useState } from "react";
import { View, Text, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { router } from "expo-router";
import { requestPasswordReset, verifyResetOtp, resetPassword } from "../src/store/authActions";
import FormField from "../src/components/FormField";
import PrimaryButton from "../src/components/PrimaryButton";
import { colors } from "../src/theme/colors";

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const run = async (operation, nextStep, successMessage) => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await operation();
      if (nextStep) setStep(nextStep);
      if (successMessage) setMessage(successMessage);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Unable to continue.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (password.length < 6) {
      setError("Your new password must contain at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    run(() => resetPassword(email.trim().toLowerCase(), password), null, "Your password has been reset. You can now log in.");
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.replace("/login")} style={styles.back}>
          <Text style={styles.backText}>‹  Back to login</Text>
        </Pressable>
        <Text style={styles.eyebrow}>ACCOUNT RECOVERY</Text>
        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.subtitle}>
          {step === 1 ? "Enter the email address linked to your TripGuard account." : step === 2 ? "Enter the one-time password sent to your email." : "Choose a new password for your account."}
        </Text>

        <View style={styles.form}>
          {step === 1 ? (
            <FormField label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
          ) : null}
          {step === 2 ? (
            <>
              <FormField label="Verification code" value={otp} onChangeText={setOtp} placeholder="Enter the OTP" keyboardType="number-pad" />
              <Pressable onPress={() => run(() => requestPasswordReset(email.trim().toLowerCase()), null, "A new reset code has been sent.")}>
                <Text style={styles.link}>Resend code</Text>
              </Pressable>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <FormField label="New password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
              <FormField label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Enter password again" secureTextEntry />
            </>
          ) : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {step === 1 ? <PrimaryButton title="Send reset code" loading={loading} disabled={!email.trim()} onPress={() => run(() => requestPasswordReset(email.trim().toLowerCase()), 2, "Check your email for the reset code.")} /> : null}
          {step === 2 ? <PrimaryButton title="Verify code" loading={loading} disabled={!otp.trim()} onPress={() => run(() => verifyResetOtp(email.trim().toLowerCase(), otp.trim()), 3)} /> : null}
          {step === 3 ? <PrimaryButton title="Reset password" loading={loading} disabled={!password || !confirmPassword} onPress={handleReset} /> : null}
          {step === 3 && message ? <PrimaryButton title="Go to login" onPress={() => router.replace("/login")} /> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 24, paddingTop: 20 },
  back: { paddingVertical: 10, alignSelf: "flex-start", marginBottom: 40 },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  eyebrow: { color: "#397A69", fontSize: 11, fontWeight: "800", letterSpacing: 1.7 },
  title: { color: colors.text, fontSize: 29, lineHeight: 36, fontWeight: "800", marginTop: 10 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 24 },
  form: { backgroundColor: colors.white, padding: 20, borderRadius: 20, gap: 18, borderWidth: 1, borderColor: colors.border },
  link: { color: "#277765", fontSize: 13, fontWeight: "700" },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19 },
  message: { color: "#277765", fontSize: 13, lineHeight: 19 },
});