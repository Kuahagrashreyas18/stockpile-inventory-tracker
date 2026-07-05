import { createContext, useContext, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { TOKEN_KEY, USER_KEY } from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    localStorage.setItem(TOKEN_KEY, data.token);
    const storedUser = { username: data.username, role: data.role };
    localStorage.setItem(USER_KEY, JSON.stringify(storedUser));
    setUser(storedUser);
    return storedUser;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "ADMIN",
      login,
      logout,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
