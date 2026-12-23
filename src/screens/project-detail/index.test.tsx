import React from "react";
import { render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/context";
import { snapshotProjects } from "@/content";
import { Project } from "@/types";
import ProjectDetailScreen from "./index";

const mockGetProjects = jest.fn();

jest.mock("@/services", () => ({
  ...jest.requireActual("@/services"),
  getProjects: () => mockGetProjects(),
}));

jest.mock("expo-router", () => ({
  Link: "Link",
  useLocalSearchParams: () => ({ slug: "brand-new" }),
  useRouter: () => ({}),
}));
jest.mock("expo-router/head", () => () => null);

const NOT_FOUND = "This project doesn't exist.";

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

async function renderScreen() {
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <ThemeProvider>
        <ProjectDetailScreen />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

describe("a project that isn't in the snapshot", () => {
  it("waits for the refresh, then shows the project", async () => {
    let resolve: (projects: Project[]) => void = () => {};
    mockGetProjects.mockReturnValue(new Promise<Project[]>((r) => (resolve = r)));

    await renderScreen();
    expect(screen.queryByText(NOT_FOUND)).toBeNull();

    resolve([{ ...snapshotProjects[0], slug: "brand-new", title: "Brand New", images: [] }]);
    expect(await screen.findByText("Brand New")).toBeTruthy();
  });

  it("says it doesn't exist once the refresh comes back without it", async () => {
    mockGetProjects.mockResolvedValue(snapshotProjects);

    await renderScreen();

    expect(await screen.findByText(NOT_FOUND)).toBeTruthy();
  });
});
