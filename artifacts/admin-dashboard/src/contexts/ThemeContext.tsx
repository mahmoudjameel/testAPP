import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface AppTheme {
  appName: string;
  appWebsite: string;
  primaryColor: string;
  accentColor: string;
  sidebarColor: string;
}

const DEFAULT_THEME: AppTheme = {
  appName: "نجيك",
  appWebsite: "https://njik.sa",
  primaryColor: "333 100% 65%",
  accentColor: "262.1 83.3% 57.8%",
  sidebarColor: "222.2 47% 8%",
};

interface ThemeContextType {
  theme: AppTheme;
  updateTheme: (updates: Partial<AppTheme>) => void;
  saveTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: DEFAULT_THEME,
  updateTheme: () => {},
  saveTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem("@njik_admin_theme");
      return saved ? { ...DEFAULT_THEME, ...JSON.parse(saved) } : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });

  const applyCSSVars = useCallback((t: AppTheme) => {
    const root = document.documentElement;
    root.style.setProperty("--primary", t.primaryColor);
    root.style.setProperty("--ring", t.primaryColor);
    root.style.setProperty("--accent", t.accentColor);
    root.style.setProperty("--card", t.sidebarColor);
  }, []);

  useEffect(() => {
    applyCSSVars(theme);
  }, [theme, applyCSSVars]);

  const updateTheme = useCallback((updates: Partial<AppTheme>) => {
    setTheme(prev => ({ ...prev, ...updates }));
  }, []);

  const saveTheme = useCallback(() => {
    localStorage.setItem("@njik_admin_theme", JSON.stringify(theme));
    applyCSSVars(theme);
  }, [theme, applyCSSVars]);

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, saveTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
