import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { AuthProvider, useAuth }        from "./src/context/AuthContext";
import { NotificationProvider }         from "./src/context/NotificationContext";
import { ThemeProvider, useTheme }      from "./src/context/ThemeContext";
import LoginScreen              from "./src/screens/LoginScreen";
import OTPScreen                from "./src/screens/OTPScreen";
import DashboardScreen          from "./src/screens/DashboardScreen";
import StaffDashboardScreen     from "./src/screens/StaffDashboardScreen";
import StudentDashboardScreen   from "./src/screens/StudentDashboardScreen";
import ForgotPasswordScreen     from "./src/screens/ForgotPasswordScreen";

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { isAuthenticated, loading, session } = useAuth();
  const { colors, resolved } = useTheme();




  if (loading) {
    return (
      <>
        <StatusBar style={resolved === "dark" ? "light" : "dark"} backgroundColor={colors.bg} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg }}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar style={resolved === "dark" ? "light" : "dark"} backgroundColor={colors.bg} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          session?.staff ? (
            <Stack.Screen name="StaffDashboard" component={StaffDashboardScreen} />
          ) : (
            <Stack.Screen name="StudentDashboard" component={StudentDashboardScreen} />
          )
        ) : (
          <>
            <Stack.Screen name="Login"          component={LoginScreen} />
            <Stack.Screen name="OTP"            component={OTPScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="StaffDashboard"   component={StaffDashboardScreen} />
            <Stack.Screen name="StudentDashboard" component={StudentDashboardScreen} />
          </>
        )}
      </Stack.Navigator>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
