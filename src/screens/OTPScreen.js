import { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { API_BASE } from "../constants/api";

const RESEND_COOLDOWN = 30;

export default function OTPScreen({ route, navigation }) {
  const { email, sessionData } = route.params;
  const { saveSession }        = useAuth();
  const { addNotification }    = useNotification();

  const [otp, setOtp]           = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]   = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const inputs                  = useRef([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyPress = (e, idx) => {
    if (e.nativeEvent.key === "Backspace" && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < 6) {
      addNotification("Please enter the full 6-digit code.", "warning");
      return;
    }

    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/api/otp/verify`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();

      if (!data.success) {
        addNotification(data.message || "OTP is incorrect or expired.", "error");
        return;
      }

      await saveSession(sessionData);
      addNotification("Login successful!", "success");
      navigation.reset({ index: 0, routes: [{ name: "Dashboard", params: { sessionData } }] });
    } catch {
      addNotification("Could not verify OTP. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    try {
      await fetch(`${API_BASE}/api/otp/send`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email }),
      });
      setCooldown(RESEND_COOLDOWN);
      addNotification("A new code has been sent to your email.", "success");
    } catch {
      addNotification("Failed to resend OTP.", "error");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>

        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.iconWrap}>
          <Text style={styles.iconText}>✉</Text>
        </View>

        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{"\n"}
          <Text style={styles.emailText}>{email}</Text>
        </Text>

        {/* OTP inputs */}
        <View style={styles.otpRow}>
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={r => inputs.current[i] = r}
              style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
              value={digit}
              onChangeText={v => handleChange(v, i)}
              onKeyPress={e => handleKeyPress(e, i)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        {/* Verify */}
        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleVerify}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnText}>Verify & Sign In</Text>
          }
        </TouchableOpacity>

        {/* Resend */}
        <TouchableOpacity
          style={styles.resendBtn}
          onPress={handleResend}
          disabled={cooldown > 0}
        >
          <Text style={[styles.resendText, cooldown > 0 && styles.resendDisabled]}>
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.note}>The code expires in 10 minutes.</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:          { flex: 1, backgroundColor: "#f7f6f3" },
  container:     { flex: 1, padding: 28, justifyContent: "center" },

  back:          { position: "absolute", top: 56, left: 28 },
  backText:      { fontSize: 14, fontWeight: "700", color: "#555" },

  iconWrap:      { width: 64, height: 64, borderRadius: 16, backgroundColor: "#111", alignItems: "center", justifyContent: "center", marginBottom: 24 },
  iconText:      { fontSize: 28, color: "#fff" },

  title:         { fontSize: 26, fontWeight: "900", color: "#111", letterSpacing: -0.5, marginBottom: 8 },
  subtitle:      { fontSize: 14, color: "#888", lineHeight: 22, marginBottom: 36 },
  emailText:     { fontWeight: "700", color: "#111" },

  otpRow:        { flexDirection: "row", gap: 10, marginBottom: 28 },
  otpInput:      { flex: 1, height: 56, borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 12, textAlign: "center", fontSize: 22, fontWeight: "800", color: "#111", backgroundColor: "#fff" },
  otpInputFilled:{ borderColor: "#111", backgroundColor: "#fff" },

  btn:           { backgroundColor: "#111", borderRadius: 12, padding: 15, alignItems: "center" },
  btnDisabled:   { opacity: 0.6 },
  btnText:       { color: "#fff", fontSize: 15, fontWeight: "700" },

  resendBtn:     { alignItems: "center", marginTop: 20 },
  resendText:    { fontSize: 13, fontWeight: "700", color: "#111" },
  resendDisabled:{ color: "#bbb" },

  note:          { fontSize: 12, color: "#bbb", textAlign: "center", marginTop: 16 },
});
