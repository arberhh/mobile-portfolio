import { ContributionDay } from "@/types";
import { DAYS, Level } from "./constants";

export function toWeeks(days: ContributionDay[]): Level[][] {
  if (days.length === 0) return [];
  // Pad the first week so every column starts on a Sunday, like GitHub's grid.
  const leading = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const padded: Level[] = [...Array(leading).fill(null), ...days.map((day) => day.level)];
  const weeks: Level[][] = [];
  for (let i = 0; i < padded.length; i += DAYS) weeks.push(padded.slice(i, i + DAYS));
  return weeks;
}
