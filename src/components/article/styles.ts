import { StyleSheet } from "react-native";
import { FONT_MEDIUM } from "@/constants";
import { INSET, radius, space } from "@/themes";

const styles = StyleSheet.create({
  body: {
    paddingBottom: space.xl,
    paddingHorizontal: INSET,
    paddingTop: space.lg,
  },
  clip: {
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  container: {
    borderRadius: radius.lg,
  },
  description: {
    marginTop: space.md,
  },
  footer: {
    alignItems: "center",
    borderTopWidth: 1,
    flexDirection: "row",
    gap: space.md,
    justifyContent: "space-between",
    marginTop: space.lg,
    paddingTop: space.md,
  },
  hairline: {
    height: 1,
  },
  // X article banners are 5:2, so `cover` never crops them.
  image: {
    aspectRatio: 5 / 2,
    width: "100%",
  },
  link: {
    flex: 1,
    fontFamily: FONT_MEDIUM,
    fontSize: 13,
    lineHeight: 20,
  },
  meta: {
    marginTop: space.xs,
  },
});

export default styles;
