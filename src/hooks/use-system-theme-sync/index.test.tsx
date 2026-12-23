import { Appearance, ColorSchemeName } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import { ThemeProvider, useTheme } from "@/context";
import useSystemThemeSync from "./index";

let changeSystemTheme: (colorScheme: ColorSchemeName) => void;

function launch(systemTheme: ColorSchemeName) {
  jest.spyOn(Appearance, "getColorScheme").mockReturnValue(systemTheme);
  const { result } = renderHook(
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
  it.each(["light", "dark"] as const)("matches a %s system theme at launch", (systemTheme) => {
    expect(launch(systemTheme).current.theme.theme).toBe(systemTheme);
  });

  it("keeps a manual choice until the system theme changes", () => {
    const result = launch("light");

    act(() => result.current.toggleTheme());
    expect(result.current.theme.theme).toBe("dark");

    changeSystemTheme("light");
    expect(result.current.theme.theme).toBe("light");
  });

  it("ignores a change to the theme it already shows", () => {
    const result = launch("dark");

    changeSystemTheme("dark");

    expect(result.current.theme.theme).toBe("dark");
  });
});
