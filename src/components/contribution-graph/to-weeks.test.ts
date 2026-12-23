import { ContributionDay } from "@/types";
import { toWeeks } from "./to-weeks";

function day(date: string, level: ContributionDay["level"]): ContributionDay {
  return { date, count: level, level };
}

describe("toWeeks", () => {
  it("pads the first week so columns start on a Sunday", () => {
    // 2026-01-01 is a Thursday.
    const days = [day("2026-01-01", 1), day("2026-01-02", 2), day("2026-01-03", 3)];

    expect(toWeeks(days)).toEqual([[null, null, null, null, 1, 2, 3]]);
  });

  it("starts a new column every Sunday", () => {
    // 2026-01-03 is a Saturday.
    const weeks = toWeeks([day("2026-01-03", 1), day("2026-01-04", 2)]);

    expect(weeks).toEqual([[null, null, null, null, null, null, 1], [2]]);
  });

  it("has no weeks without days", () => {
    expect(toWeeks([])).toEqual([]);
  });
});
