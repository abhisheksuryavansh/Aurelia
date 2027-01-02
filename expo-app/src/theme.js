import React, { createContext, useContext } from "react";
import { Platform } from "react-native";

export const DARK_COLORS = {
  bg: "#0b0d06",
  headerBg: "#0e1008",
  card: "#14170d",
  card2: "#1b1f12",
  cardHighlight: "#222816",
  taskDoneBg: "#1d2211",
  navBg: "rgba(16, 19, 10, 0.96)",
  scrim: "rgba(11, 13, 6, 0.20)",
  splashBg: "rgba(8, 17, 14, 0.96)",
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

export const BRIGHT_COLORS = {
  bg: "#f6f8ef",
  headerBg: "#eef3df",
  card: "#ffffff",
  card2: "#e9f2cc",
  cardHighlight: "#e1f1ae",
  taskDoneBg: "#e5f3b8",
  navBg: "rgba(246, 248, 239, 0.96)",
  scrim: "rgba(248, 250, 242, 0.18)",
  splashBg: "rgba(246, 248, 239, 0.95)",
  gold: "#6c9400",
  goldLight: "#557800",
  goldBright: "#92c400",
  gold2: "#446100",
  ivory: "#141908",
  mute: "#4a5534",
  line: "rgba(98, 130, 0, 0.28)",
  lineSoft: "rgba(98, 130, 0, 0.16)",
  lineBright: "rgba(108, 148, 0, 0.65)",
  no: "#d14343",
  err: "#c23636",
  darkText: "#ffffff",
  unmarked: "#b5c490",
};

export const COLORS = DARK_COLORS;

export const ThemeContext = createContext({
  mode: "dark",
  colors: DARK_COLORS,
  toggleTheme: () => {},
  setTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

export const LUXURY_SHADOW = {
  shadowColor: "#000000",
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.35,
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
