import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function DashboardScreen({ route, navigation }) {
  const { saveSession, logout, session } = useAuth();
  const { sessionData } = route?.params || {};

  // If arriving from login (not restored from storage), save the session now
  // (OTP screen saves it, but no-OTP path goes directly here)
  const data = session || sessionData;

  const profile = data?.staff || data?.student;
  const school  = data?.school;
  const name    = profile?.full_name || profile?.username || "User";
  const role    = data?.staff ? "Staff / Teacher" : "Student";

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: "Login" }] });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.greeting}>Welcome back 👋</Text>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.role}>{role}</Text>
        {school && <Text style={styles.school}>{school.school_name}</Text>}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: "#f7f6f3", padding: 28, justifyContent: "center" },
  card:        { backgroundColor: "#fff", borderRadius: 16, padding: 28, borderWidth: 1, borderColor: "#ebebeb", marginBottom: 24 },
  greeting:    { fontSize: 13, color: "#888", marginBottom: 6 },
  name:        { fontSize: 24, fontWeight: "900", color: "#111", letterSpacing: -0.5, marginBottom: 4 },
  role:        { fontSize: 13, fontWeight: "600", color: "#555", marginBottom: 4 },
  school:      { fontSize: 12, color: "#aaa" },
  logoutBtn:   { borderWidth: 1.5, borderColor: "#ddd", borderRadius: 12, padding: 14, alignItems: "center" },
  logoutText:  { fontSize: 14, fontWeight: "700", color: "#555" },
});
