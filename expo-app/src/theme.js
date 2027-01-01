import { Platform } from "react-native";

export const COLORS = {
  bg: "#0b0d06",
  card: "#14170d",
  card2: "#1b1f12",
  cardHighlight: "#222816",
  gold: "#d9f44a",
  goldLight: "#e3f76c",
  goldBright: "#eefc94",
  gold2: "#9db52a",
  ivory: "#f5f7ee",
  mute: "#8d947b",
  line: "rgba(217, 244, 74, 0.18)",
  lineSoft: "rgba(217, 244, 74, 0.1)",
  lineBright: "rgba(217, 244, 74, 0.45)",
  no: "#d96b6b",
  err: "#f29494",
  darkText: "#0d0f08",
  unmarked: "#3b422a",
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
  shadowColor: "#d9f44a",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.24,
  shadowRadius: 12,
  elevation: 6,
};
