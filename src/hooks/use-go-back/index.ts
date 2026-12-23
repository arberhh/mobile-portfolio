import { useRouter } from "expo-router";

// A deep link opens a screen with no history, so "back" goes Home.
export default function useGoBack() {
  const router = useRouter();

  return () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };
}
