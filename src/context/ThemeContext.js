import { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";

const ThemeContext = createContext(null);

const THEME_KEY = "scladapp_theme";

// All colors for light and dark
const COLORS = {
  light: {
    bg:           "#f7f6f3",
    card:         "#ffffff",
    border:       "#e0e0e0",
    text:         "#111111",
    textSub:      "#555555",
    textMuted:    "#aaaaaa",
    label:        "#888888",
    inputBg:      "#ffffff",
    inputBorder:  "#e0e0e0",
    btnPrimary:   "#111111",
    btnText:      "#ffffff",
    placeholder:  "#bbbbbb",
    icon:         "#555555",
  },
  dark: {
    bg:           "#0d0d0d",
    card:         "#1a1a1a",
    border:       "#2a2a2a",
    text:         "#f0f0f0",
    textSub:      "#aaaaaa",
    textMuted:    "#555555",
    label:        "#666666",
    inputBg:      "#252525",
    inputBorder:  "#333333",
    btnPrimary:   "#ffffff",
    btnText:      "#111111",
    placeholder:  "#444444",
    icon:         "#aaaaaa",
  },
};

export function ThemeProvider({ children }) {
  const systemScheme              = useColorScheme(); // "light" | "dark" | null
  const [preference, setPreference] = useState("system"); // "light" | "dark" | "system"

  // Restore saved preference
  useEffect(() => {
    SecureStore.getItemAsync(THEME_KEY).then(val => {
      if (val === "light" || val === "dark" || val === "system") {
        setPreference(val);
      }
    }).catch(() => {});
  }, []);

  const setTheme = async (val) => {
    setPreference(val);
    await SecureStore.setItemAsync(THEME_KEY, val);
  };

  const cycleTheme = () => {
    const next = preference === "system" ? "light" : preference === "light" ? "dark" : "system";
    setTheme(next);
  };

  // Resolved = what's actually applied
  const resolved = preference === "system" ? (systemScheme || "light") : preference;
  const colors   = COLORS[resolved];

  return (
    <ThemeContext.Provider value={{ preference, resolved, colors, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
