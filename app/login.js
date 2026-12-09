import { useState } from "react";
import { View, Text, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Link, router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, resendVerificationEmail } from "../src/store/authActions";
import FormField from "../src/components/FormField";
import PrimaryButton from "../src/components/PrimaryButton";
import { colors } from "../src/theme/colors";

export default function LoginScreen() {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [verificationNotice, setVerificationNotice] = useState(false);
  const [notice, setNotice] = useState("");

  const handleLogin = async () => {
    setError("");
    setNotice("");

    try {
      const result = await dispatch(loginUser({ email: email.trim(), password }));
      const role = result.user?.role;

      if (role === "admin") router.replace("/admin");
      else if (role === "owner") router.replace("/owner");
      else router.replace("/traveller");
    } catch (loginError) {
      setError(loginError.message);
      setVerificationNotice(loginError.emailVerificationRequired);
    }
  };

  const handleResend = async () => {
    try {
      await resendVerificationEmail(email.trim());
      setNotice("A new verification email has been sent. Check your inbox.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to resend the email.");
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.replace("/")} style={styles.back}>
          <Text style={styles.backText}>‹  Back to TripGuard</Text>
        </Pressable>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>WELCOME BACK</Text>
          <Text style={styles.title}>Log in to your account</Text>
          <Text style={styles.subtitle}>Pick up where your next journey begins.</Text>
        </View>

        <View style={styles.form}>
          <FormField
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
          />
          <Pressable onPress={() => router.push("/forgot-password")} style={styles.forgot}>
            <Text style={styles.link}>Forgot password?</Text>
          </Pressable>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          {verificationNotice ? (
            <Pressable onPress={handleResend} style={styles.resend}>
              <Text style={styles.link}>Resend verification email</Text>
            </Pressable>
          ) : null}
          <PrimaryButton title="Log in" onPress={handleLogin} loading={isLoading} disabled={!email.trim() || !password} />
        </View>

        <View style={styles.bottom}>
          <Text style={styles.bottomText}>New to TripGuard?</Text>
          <Link href="/register" style={styles.link}> Create an account</Link>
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
  header: { marginTop: 44, marginBottom: 30 },
  eyebrow: { color: "#397A69", fontSize: 11, fontWeight: "800", letterSpacing: 1.7 },
  title: { color: colors.text, fontSize: 29, lineHeight: 36, fontWeight: "800", marginTop: 10 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8 },
  form: { backgroundColor: colors.white, padding: 20, borderRadius: 20, gap: 18, borderWidth: 1, borderColor: colors.border },
  forgot: { alignSelf: "flex-end", marginTop: -7 },
  link: { color: "#277765", fontSize: 13, fontWeight: "700" },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19 },
  notice: { color: "#277765", fontSize: 13, lineHeight: 19 },
  resend: { alignSelf: "flex-start" },
  bottom: { flexDirection: "row", justifyContent: "center", marginTop: 26 },
  bottomText: { color: colors.muted, fontSize: 13 },
});