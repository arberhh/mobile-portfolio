import { useEffect, useState } from "react";
import useAppFonts from "./use-app-fonts";
import useSystemThemeSync from "./use-system-theme-sync";

// `initialValue` is the build-time snapshot when one exists. With it, the
// screen renders content immediately (and in static HTML), the fetch only
// refreshes it, and a failed refresh keeps the snapshot instead of an error.
// `loading` covers that refresh too, so a screen can tell "not in the snapshot
// yet" from "doesn't exist".
function useAsync<T>(fetcher: () => Promise<T>, initialValue: T, hasInitialData = false) {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function run() {
      try {
        setData(await fetcher());
      } catch (err) {
        console.error(err);
        if (!hasInitialData) setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    }

    run();
  }, [fetcher, hasInitialData]);

  return { data, loading, error };
}

export { useAppFonts, useAsync, useSystemThemeSync };
