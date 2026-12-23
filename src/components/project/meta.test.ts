import { formatMeta } from "./meta";

// Shows the invisible characters: ~ is a non-breaking space, ^ a word joiner.
function visible(text: string) {
  return text.replace(/\u00A0/g, "~").replace(/\u2060/g, "^");
}

describe("formatMeta", () => {
  it("only lets a line wrap after a separator", () => {
    expect(visible(formatMeta("Mobile Engineer · Twig, London", "Dec 2022 – May 2024"))).toBe(
      "Mobile~Engineer~· Twig,~London~· Dec~2022~–^~May~2024",
    );
  });

  it("leaves out a missing part and its separator", () => {
    expect(formatMeta("Engineer", "")).toBe("Engineer");
    expect(formatMeta("", "2025")).toBe("2025");
    expect(formatMeta("", "")).toBe("");
  });
});
