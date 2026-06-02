import { createContext, useContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";

const AuthContext = createContext(null);

const SESSION_KEY = "scladapp_session";

export const AuthProvider = ({ children }) => {
  const [session, setSession]         = useState(null); // full data.data object
  const [isAuthenticated, setIsAuth]  = useState(false);
  const [loading, setLoading]         = useState(true); // true while restoring session

  // Restore session on app start
  useEffect(() => {
    const restore = async () => {
      try {
        const raw = await SecureStore.getItemAsync(SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setSession(parsed);
          setIsAuth(true);
        }
      } catch (_) {}
      finally { setLoading(false); }
    };
    restore();
  }, []);

  // Save full session (token + profile + school + subscription)
  const saveSession = async (data) => {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(data));
    setSession(data);
    setIsAuth(true);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    setSession(null);
    setIsAuth(false);
  };

  return (
    <AuthContext.Provider value={{ session, isAuthenticated, loading, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
