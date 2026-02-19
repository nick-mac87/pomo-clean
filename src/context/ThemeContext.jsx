import { createContext, useContext, useState, useEffect } from "react";
import { lightTokens, darkTokens } from "../themes/tokens.js";
import strings from "../utils/strings.js";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setIsDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const tokens = isDark ? darkTokens : lightTokens;
  const variant = isDark ? "dark" : "light";

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(tokens).forEach(([key, value]) => {
      if (key.startsWith("--")) root.style.setProperty(key, value);
    });
    root.setAttribute("data-variant", variant);
  }, [tokens, variant]);

  return (
    <ThemeContext.Provider value={{ isDark, variant, tokens, s: strings }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
