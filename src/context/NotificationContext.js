import { createContext, useContext, useState, useRef, useCallback } from "react";
import {
  View, Text, Animated, StyleSheet,
  TouchableOpacity, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const NotificationContext = createContext(null);

const TYPES = {
  success: { bg: "#111",     icon: "✓", accent: "#a8ff78" },
  error:   { bg: "#cc3333",  icon: "✕", accent: "#fff" },
  info:    { bg: "#1a1a2e",  icon: "ℹ", accent: "#a29bfe" },
  warning: { bg: "#b45309",  icon: "⚠", accent: "#fde68a" },
};

const AUTO_DISMISS = 3500;

function NotificationItem({ item, onDismiss }) {
  const anim   = useRef(new Animated.Value(-120)).current;
  const opac   = useRef(new Animated.Value(0)).current;
  const config = TYPES[item.type] || TYPES.info;

  // Slide in
  useRef((() => {
    Animated.parallel([
      Animated.spring(anim, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
      Animated.timing(opac, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  })()).current;

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: -120, duration: 250, useNativeDriver: true }),
      Animated.timing(opac, { toValue: 0,    duration: 200, useNativeDriver: true }),
    ]).start(() => onDismiss(item.id));
  }, [item.id, onDismiss]);

  // Auto dismiss
  useRef((() => {
    const t = setTimeout(dismiss, AUTO_DISMISS);
    return () => clearTimeout(t);
  })()).current;

  return (
    <Animated.View
      style={[
        styles.item,
        { backgroundColor: config.bg, transform: [{ translateY: anim }], opacity: opac },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: config.accent + "22" }]}>
        <Text style={[styles.icon, { color: config.accent }]}>{config.icon}</Text>
      </View>
      <Text style={styles.message} numberOfLines={3}>{item.message}</Text>
      <TouchableOpacity onPress={dismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={styles.close}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const insets = useSafeAreaInsets();

  const addNotification = useCallback((message, type = "info") => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    setNotifications(prev => [...prev, { id, message, type }]);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}

      {/* Notification stack — renders on top of everything */}
      <View
        style={[styles.stack, { top: insets.top + (Platform.OS === "android" ? 8 : 4) }]}
        pointerEvents="box-none"
      >
        {notifications.map(item => (
          <NotificationItem
            key={item.id}
            item={item}
            onDismiss={removeNotification}
          />
        ))}
      </View>
    </NotificationContext.Provider>
  );
}

export const useNotification = () => useContext(NotificationContext);

const styles = StyleSheet.create({
  stack: {
    position:  "absolute",
    left:      12,
    right:     12,
    zIndex:    9999,
    gap:       8,
    flexDirection: "column",
  },
  item: {
    flexDirection:  "row",
    alignItems:     "center",
    gap:            10,
    borderRadius:   14,
    paddingVertical:   13,
    paddingHorizontal: 14,
    shadowColor:    "#000",
    shadowOffset:   { width: 0, height: 4 },
    shadowOpacity:  0.18,
    shadowRadius:   12,
    elevation:      8,
  },
  iconWrap: {
    width:         32,
    height:        32,
    borderRadius:  8,
    alignItems:    "center",
    justifyContent:"center",
    flexShrink:    0,
  },
  icon:    { fontSize: 14, fontWeight: "800" },
  message: { flex: 1, fontSize: 13, fontWeight: "600", color: "#fff", lineHeight: 18 },
  close:   { fontSize: 12, color: "rgba(255,255,255,0.5)", fontWeight: "700" },
});
