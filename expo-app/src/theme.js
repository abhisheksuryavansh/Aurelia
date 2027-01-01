import { Platform } from "react-native";

export const COLORS = {
  bg: "#060e0b",
  card: "#0c1813",
  card2: "#10211a",
  cardHighlight: "#142920",
  gold: "#d9bd86",
  goldLight: "#f4e2b8",
  goldBright: "#faecc7",
  gold2: "#9e7b40",
  ivory: "#f6f0e4",
  mute: "#8c9c92",
  line: "rgba(217, 189, 134, 0.24)",
  lineSoft: "rgba(217, 189, 134, 0.12)",
  lineBright: "rgba(244, 226, 184, 0.45)",
  no: "#a4525c",
  err: "#e79aa3",
  darkText: "#0d1a14",
  unmarked: "#34483e",
};

export const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

export const LUXURY_SHADOW = {
  shadowColor: "#000000",
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.45,
  shadowRadius: 18,
  elevation: 8,
};

export const GOLD_GLOW = {
  shadowColor: "#d9bd86",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.22,
  shadowRadius: 12,
  elevation: 6,
};
