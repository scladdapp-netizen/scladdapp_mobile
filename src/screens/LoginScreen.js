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

export default function LoginScreen({ navigation }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { addNotification }     = useNotification();
  const { colors, resolved, setTheme } = useTheme();
  const toggleTheme = () => setTheme(resolved === "light" ? "dark" : "light");
  const s = makeStyles(colors, resolved);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      addNotification("Please enter your email and password.", "warning");
      return;
    }

    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/login`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();

      if (!data.success) {
        addNotification(data.message || "Invalid credentials.", "error");
        return;
      }

      const { admin, staff, student } = data.data;

      if (admin && !staff && !student) {
        addNotification("Admin accounts are web only. Please log in at scladapp.com.", "warning");
        return;
      }

      const profile     = staff || student;
      const requiresOTP = profile?.two_fac_auth === true;

      if (requiresOTP) {
        const otpRes  = await fetch(`${API_BASE}/api/otp/send`, {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ email: email.trim().toLowerCase() }),
        });
        const otpData = await otpRes.json();

        if (!otpData.success) {
          addNotification(otpData.message || "Failed to send OTP.", "error");
          return;
        }

        addNotification("Verification code sent to your email.", "success");
        navigation.navigate("OTP", { email: email.trim().toLowerCase(), sessionData: data.data });
      } else {
        navigation.navigate("Dashboard", { sessionData: data.data });
      }
    } catch {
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

          {/* Deco: large ghost circle — top right */}
          <View style={s.decoCircleLg} pointerEvents="none" />
          {/* Deco: medium rotated box — bottom right */}
          <View style={s.decoBoxMd} pointerEvents="none" />
          {/* Deco: small circle — bottom left */}
          <View style={s.decoCircleSm} pointerEvents="none" />
          {/* Deco: tiny rotated box — top left area */}
          <View style={s.decoBoxSm} pointerEvents="none" />

          {/* Theme toggle */}
          <TouchableOpacity style={[s.themeBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={toggleTheme} activeOpacity={0.7}>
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

          <Text style={[s.title, { color: colors.text }]}>Welcome back</Text>
          <Text style={[s.subtitle, { color: colors.textSub }]}>Sign in to continue to your dashboard</Text>

          {/* Email */}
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

          {/* Password */}
          <View style={s.fieldWrap}>
            <Text style={[s.label, { color: colors.label }]}>PASSWORD</Text>
            <View style={s.passRow}>
              <TextInput
                style={[s.input, s.passInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor={colors.placeholder}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={[s.eyeBtn, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}
                onPress={() => setShowPass(v => !v)}
              >
                <Text style={[s.eyeText, { color: colors.textSub }]}>{showPass ? "Hide" : "Show"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[s.btn, { backgroundColor: colors.btnPrimary }, loading && s.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={colors.btnText} />
              : <Text style={[s.btnText, { color: colors.btnText }]}>Sign In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={s.forgotLink} onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={[s.forgotLinkText, { color: colors.btnPrimary }]}>Forgot your password?</Text>
          </TouchableOpacity>

          <Text style={[s.note, { color: colors.textMuted }]}>
            Staff and students only. Admin access is web-only.
          </Text>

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

  // ── Deco shapes on the background ──────────────────────────────────────
  decoCircleLg: {
    position:     "absolute",
    width:        220,
    height:       220,
    borderRadius: 110,
    borderWidth:  28,
    borderColor:  resolved === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.05)",
    top:          -70,
    right:        -50,
    zIndex:       0,
  },
  decoBoxMd: {
    position:     "absolute",
    width:        90,
    height:       90,
    borderRadius: 16,
    borderWidth:  2,
    borderColor:  resolved === "dark" ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.07)",
    bottom:       80,
    right:        40,
    transform:    [{ rotate: "22deg" }],
    zIndex:       0,
  },
  decoCircleSm: {
    position:     "absolute",
    width:        140,
    height:       140,
    borderRadius: 70,
    borderWidth:  18,
    borderColor:  resolved === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
    bottom:       -50,
    left:         -40,
    zIndex:       0,
  },
  decoBoxSm: {
    position:     "absolute",
    width:        48,
    height:       48,
    borderRadius: 10,
    borderWidth:  1.5,
    borderColor:  resolved === "dark" ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.08)",
    top:          100,
    left:         220,
    transform:    [{ rotate: "14deg" }],
    zIndex:       0,
  },

  // ── Content ─────────────────────────────────────────────────────────────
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

  passRow:       { flexDirection: "row", alignItems: "center" },
  passInput:     { flex: 1, borderTopRightRadius: 0, borderBottomRightRadius: 0, borderRightWidth: 0 },
  eyeBtn:        { borderWidth: 1.5, borderLeftWidth: 0, borderTopRightRadius: 10, borderBottomRightRadius: 10, paddingHorizontal: 14, paddingVertical: 13 },
  eyeText:       { fontSize: 12, fontWeight: "700" },

  btn:           { borderRadius: 12, padding: 15, alignItems: "center", marginTop: 8 },
  btnDisabled:   { opacity: 0.6 },
  btnText:       { fontSize: 15, fontWeight: "700" },

  note:          { fontSize: 12, textAlign: "center", marginTop: 20, lineHeight: 18 },

  forgotLink:     { alignItems: "center", marginTop: 16 },
  forgotLinkText: { fontSize: 13, fontWeight: "600" },
});
