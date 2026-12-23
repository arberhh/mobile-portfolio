import React, { useMemo } from "react";
import { View } from "react-native";
import { getContributions } from "@/services";
import { useAsync } from "@/hooks";
import { useTheme } from "@/context";
import { cardElevation } from "@/themes";
import { Contributions } from "@/types";
import SectionHeading from "../section-heading";
import { LEVEL_COLORS } from "./constants";
import FillGrid from "./fill-grid";
import RollingTotal from "./rolling-total";
import styles from "./styles";
import { toWeeks } from "./to-weeks";

const fetchNothing = () => Promise.resolve<Contributions | null>(null);

export default function ContributionGraph({ username }: { username: string }) {
  const { theme } = useTheme();
  const fetcher = useMemo(
    () => (username ? () => getContributions(username) : fetchNothing),
    [username],
  );
  // No snapshot to start from, so this one does report `loading`.
  const { data, loading } = useAsync<Contributions | null>(fetcher, null);
  const weeks = useMemo(() => toWeeks(data?.days ?? []), [data]);

  // It's decorative, so if it fails, render nothing rather than an error.
  if (!loading && weeks.length === 0) return null;

  return (
    <View style={styles.container}>
      <SectionHeading bracket="[github]" title="Contribution activity" />
      {/* The empty grid and rolling total are the loading state; the grid
          also holds its space, so the contact links below don't jump. */}
      <View
        dataSet={{ inset: "" }}
        style={[styles.card, { backgroundColor: theme.cardBackground }, cardElevation[theme.theme]]}
        accessible
        accessibilityLabel={
          data
            ? `${data.total} GitHub contributions in the last year`
            : "Loading GitHub contributions"
        }
      >
        <RollingTotal value={data?.total ?? null} />
        <FillGrid weeks={data ? weeks : null} colors={LEVEL_COLORS[theme.theme]} />
      </View>
    </View>
  );
}
