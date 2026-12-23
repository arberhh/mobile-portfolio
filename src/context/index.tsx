import React, { createContext, useContext, useState } from "react";
import { Theme, lightTheme, darkTheme } from "@/themes";
import { Props } from "@/types";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeState | undefined>(undefined);

function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// Dark first: the static HTML is dark, and useSystemThemeSync matches the OS
// after mount.
function ThemeProvider({ children }: Props) {
  const [theme, setTheme] = useState(darkTheme);

  function toggleTheme() {
    setTheme((current) => (current === lightTheme ? darkTheme : lightTheme));
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

interface ThemeScopeProps extends Props {
  theme: Theme;
}

// Re-provides fixed tokens to a subtree (e.g. the always-navy hero window)
// while the toggle still flips the app theme.
function ThemeScope({ theme, children }: ThemeScopeProps) {
  const { toggleTheme } = useTheme();
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export { ThemeProvider, ThemeScope, useTheme };
