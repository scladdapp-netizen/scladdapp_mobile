import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView,
} from "react-native";
import { API_BASE } from "../constants/api";
import { useNotification } from "../context/NotificationContext";
import { useTheme } from "../context/ThemeContext";

const THEME_ICONS = { light: "☀️", dark: "🌙" };

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent]     = useState(false);
  const { addNotification } = useNotification();
  const { colors, resolved, setTheme } = useTheme();
  const toggleTheme = () => setTheme(resolved === "light" ? "dark" : "light");
  const s = makeStyles(colors, resolved);

  const handleSend = async () => {
    if (!email.trim()) {
      addNotification("Please enter your email address.", "warning");
      return;
    }

    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/forgot-password`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();

      if (data.success) {
        setSent(true);
        addNotification("Reset link sent! Check your email.", "success");
      } else {
        addNotification(data.message || "Something went wrong.", "error");
      }
    } catch (_) {
      addNotification("Could not connect to the server. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[s.flex, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.container}>

          {/* Deco shapes */}
          <View style={s.decoCircleLg} pointerEvents="none" />
          <View style={s.decoBoxMd}    pointerEvents="none" />
          <View style={s.decoCircleSm} pointerEvents="none" />
          <View style={s.decoBoxSm}    pointerEvents="none" />

          {/* Theme toggle */}
          <TouchableOpacity
            style={[s.themeBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={toggleTheme}
            activeOpacity={0.7}
          >
            <Text style={s.themeIcon}>{THEME_ICONS[resolved]}</Text>
            <Text style={[s.themeLabel, { color: colors.textMuted }]}>
              {resolved === "light" ? "Light" : "Dark"}
            </Text>
          </TouchableOpacity>

          {/* Brand */}
          <View style={s.brandWrap}>
            <View style={[s.brandIcon, { backgroundColor: colors.btnPrimary }]}>
              <Text style={[s.brandIconText, { color: colors.btnText }]}>S</Text>
            </View>
            <Text style={[s.brandName, { color: colors.text }]}>Scladapp</Text>
          </View>

          {!sent ? (
            <>
              <Text style={[s.title, { color: colors.text }]}>Reset your password</Text>
              <Text style={[s.subtitle, { color: colors.textSub }]}>
                Enter your email and we'll send you a reset link.
              </Text>

              {/* Email field */}
              <View style={s.fieldWrap}>
                <Text style={[s.label, { color: colors.label }]}>EMAIL ADDRESS</Text>
                <TextInput
                  style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@school.com"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Submit */}
              <TouchableOpacity
                style={[s.btn, { backgroundColor: colors.btnPrimary }, (!email.trim() || loading) && s.btnDisabled]}
                onPress={handleSend}
                disabled={!email.trim() || loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color={colors.btnText} />
                  : <Text style={[s.btnText, { color: colors.btnText }]}>Send Reset Link</Text>
                }
              </TouchableOpacity>
            </>
          ) : (
            /* Success state */
            <View style={s.successWrap}>
              <View style={[s.successIcon, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={s.successEmoji}>✉️</Text>
              </View>
              <Text style={[s.title, { color: colors.text }]}>Check your inbox</Text>
              <Text style={[s.subtitle, { color: colors.textSub }]}>
                A reset link has been sent to your email. The link expires in 1 hour.
              </Text>
            </View>
          )}

          {/* Footer */}
          <TouchableOpacity style={s.backLink} onPress={() => navigation.navigate("Login")}>
            <Text style={[s.backLinkText, { color: colors.btnPrimary }]}>← Back to login</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors, resolved) => StyleSheet.create({
  flex:    { flex: 1 },
  scroll:  { flexGrow: 1, justifyContent: "center" },

  container: {
    padding:  28,
    position: "relative",
  },

  // Deco shapes
  decoCircleLg: {
    position: "absolute", width: 220, height: 220, borderRadius: 110,
    borderWidth: 28, top: -70, right: -50, zIndex: 0,
    borderColor: resolved === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.05)",
  },
  decoBoxMd: {
    position: "absolute", width: 90, height: 90, borderRadius: 16,
    borderWidth: 2, bottom: 80, right: 40, transform: [{ rotate: "22deg" }], zIndex: 0,
    borderColor: resolved === "dark" ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.07)",
  },
  decoCircleSm: {
    position: "absolute", width: 140, height: 140, borderRadius: 70,
    borderWidth: 18, bottom: -50, left: -40, zIndex: 0,
    borderColor: resolved === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
  },
  decoBoxSm: {
    position: "absolute", width: 48, height: 48, borderRadius: 10,
    borderWidth: 1.5, top: 100, left: 220, transform: [{ rotate: "14deg" }], zIndex: 0,
    borderColor: resolved === "dark" ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.08)",
  },

  themeBtn:      { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-end", marginBottom: 32, padding: 8, borderRadius: 20, borderWidth: 1 },
  themeIcon:     { fontSize: 14 },
  themeLabel:    { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },

  brandWrap:     { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 32 },
  brandIcon:     { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  brandIconText: { fontWeight: "900", fontSize: 18 },
  brandName:     { fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },

  title:         { fontSize: 26, fontWeight: "900", letterSpacing: -0.5, marginBottom: 6 },
  subtitle:      { fontSize: 14, marginBottom: 32, lineHeight: 20 },

  fieldWrap:     { marginBottom: 18 },
  label:         { fontSize: 10, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase", marginBottom: 7 },
  input:         { borderWidth: 1.5, borderRadius: 10, padding: 13, fontSize: 14 },

  btn:           { borderRadius: 12, padding: 15, alignItems: "center", marginTop: 8 },
  btnDisabled:   { opacity: 0.5 },
  btnText:       { fontSize: 15, fontWeight: "700" },

  successWrap:   { alignItems: "center", paddingVertical: 16 },
  successIcon:   { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", borderWidth: 1.5, marginBottom: 24 },
  successEmoji:  { fontSize: 32 },

  backLink:      { marginTop: 28, alignItems: "center" },
  backLinkText:  { fontSize: 14, fontWeight: "600" },
});
