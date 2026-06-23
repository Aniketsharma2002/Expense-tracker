import { createContext, useContext, useState } from "react";
const AuthContext = createContext(null);
const loadStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(loadStoredUser());
  const login = (email, password) => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("userData") || "null");
      if (storedUser && storedUser.email === email && storedUser.password === password) {
        setUser(storedUser);
        localStorage.setItem("user", JSON.stringify(storedUser));
        return true;
      }
    } catch {
      return false;
    }
    return false;
  };
  const signup = (email, password) => {
    if (!email.trim() || !password.trim()) return false;
    const newUser = { email: email.trim(), password: password.trim() };
    localStorage.setItem("userData", JSON.stringify(newUser));
    localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser);
    return true;
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };
  return <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>;
};
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
