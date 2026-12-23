import React, { ReactNode, useEffect } from "react";
import { act, renderHook } from "@testing-library/react-native";
import { darkTheme, lightTheme } from "@/themes";
import { ThemeProvider, ThemeScope, useTheme } from "./index";

describe("ThemeProvider", () => {
  it("starts dark, and each toggle flips the theme", async () => {
    const { result } = await renderHook(() => useTheme(), { wrapper: ThemeProvider });
    expect(result.current.theme).toBe(darkTheme);

    await act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe(lightTheme);

    await act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe(darkTheme);
  });
});

describe("ThemeScope", () => {
  it("keeps its own tokens under a light provider and passes the toggle up", async () => {
    const appThemes: string[] = [];
    function AppTheme({ children }: { children: ReactNode }) {
      const { theme } = useTheme();
      useEffect(() => {
        appThemes.push(theme.theme);
      }, [theme.theme]);
      return <ThemeScope theme={darkTheme}>{children}</ThemeScope>;
    }
    function wrapper({ children }: { children: ReactNode }) {
      return (
        <ThemeProvider>
          <AppTheme>{children}</AppTheme>
        </ThemeProvider>
      );
    }

    const { result } = await renderHook(() => useTheme(), { wrapper });
    // The provider starts dark; the scoped toggle flips the app to light.
    await act(() => result.current.toggleTheme());

    expect(appThemes.at(-1)).toBe("light");
    expect(result.current.theme.theme).toBe("dark");
  });
});
