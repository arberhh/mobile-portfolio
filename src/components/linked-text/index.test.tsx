import React from "react";
import { Linking } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { ThemeProvider } from "@/context";
import LinkedText from "./index";

async function renderText(text: string) {
  await render(<LinkedText style={{}} text={text} />, { wrapper: ThemeProvider });
}

describe("LinkedText", () => {
  it("turns [label](url) into a link and keeps the text around it", async () => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    await renderText("I built [Nectar](https://example.com/a) and [Twig](https://example.com/b).");

    expect(screen.getByText("I built Nectar and Twig.")).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(2);

    await fireEvent.press(screen.getByText("Twig"));
    expect(openURL).toHaveBeenCalledWith("https://example.com/b");
  });

  it("keeps spaces inside the brackets out of the link", async () => {
    await renderText("see[ Nectar ](https://example.com)now");

    expect(screen.getByRole("link")).toHaveTextContent("Nectar", { normalizer: (s) => s });
    expect(screen.getByText("see Nectar now")).toBeTruthy();
  });

  it("leaves plain text and non-http links alone", async () => {
    await renderText("[x](javascript:alert(1)) and [not a link]");

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("[x](javascript:alert(1)) and [not a link]")).toBeTruthy();
  });
});
