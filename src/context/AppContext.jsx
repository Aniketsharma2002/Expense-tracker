import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api";
const AppContext = createContext(null);
export function AppProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({ currency: "₹", theme: "light" });
  const reloadCategories = useCallback(async () => {
    const data = await api.categories.getAll();
    setCategories(data);
  }, []);
  const reloadSettings = useCallback(async () => {
    const data = await api.settings.getAll();
    setSettings(data);
    document.body.classList.toggle("dark", data.theme === "dark");
  }, []);
  const updateSetting = useCallback(async (key, value) => {
    await api.settings.set(key, value);
    await reloadSettings();
  }, [reloadSettings]);
  useEffect(() => {
    let cancelled = false;
    const initialize = async () => {
      if (cancelled) return;
      await reloadCategories();
      if (cancelled) return;
      await reloadSettings();
    };
    void initialize();
    return () => {
      cancelled = true;
    };
  }, [reloadCategories, reloadSettings]);
  return <AppContext.Provider value={{
    categories,
    settings,
    reloadCategories,
    updateSetting,
    currency: settings.currency ?? "₹",
    isDark: settings.theme === "dark"
  }}>
      {children}
    </AppContext.Provider>;
}
export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
}
