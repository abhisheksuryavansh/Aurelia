import { Platform } from "react-native";

export const COLORS = {
  bg: "#0b1612",
  card: "#11201a",
  card2: "#162a22",
  gold: "#d9bd86",
  goldLight: "#f0dcae",
  gold2: "#a8854c",
  ivory: "#f4eee2",
  mute: "#9aa89f",
  line: "rgba(217, 189, 134, 0.2)",
  no: "#a4525c",
  err: "#e79aa3",
  darkText: "#14241c",
  unmarked: "#3d5248",
};

export const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});
