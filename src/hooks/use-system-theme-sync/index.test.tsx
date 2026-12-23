import { Appearance, ColorSchemeName } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import { ThemeProvider, useTheme } from "@/context";
import useSystemThemeSync from "./index";

let changeSystemTheme: (colorScheme: ColorSchemeName) => Promise<void>;

async function launch(systemTheme: ColorSchemeName) {
  jest.spyOn(Appearance, "getColorScheme").mockReturnValue(systemTheme);
  const { result } = await renderHook(
    () => {
      useSystemThemeSync();
      return useTheme();
    },
    { wrapper: ThemeProvider },
  );
  return result;
}

beforeEach(() => {
  jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
    changeSystemTheme = (colorScheme) => act(() => listener({ colorScheme }));
    return { remove: () => {} };
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useSystemThemeSync", () => {
  it.each(["light", "dark"] as const)(
    "matches a %s system theme at launch",
    async (systemTheme) => {
      const result = await launch(systemTheme);
      expect(result.current.theme.theme).toBe(systemTheme);
    },
  );

  it("keeps a manual choice until the system theme changes", async () => {
    const result = await launch("light");

    await act(() => result.current.toggleTheme());
    expect(result.current.theme.theme).toBe("dark");

    await changeSystemTheme("light");
    expect(result.current.theme.theme).toBe("light");
  });

  it("ignores a change to the theme it already shows", async () => {
    const result = await launch("dark");

    await changeSystemTheme("dark");

    expect(result.current.theme.theme).toBe("dark");
  });
});
