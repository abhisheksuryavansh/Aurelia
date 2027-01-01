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
  scrim: "rgba(11, 13, 6, 0.46)",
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
  bg: "#f4f6ec",
  headerBg: "#eef2e1",
  card: "#ffffff",
  card2: "#edf2dc",
  cardHighlight: "#e4eccb",
  taskDoneBg: "#e9f0d4",
  navBg: "rgba(244, 246, 236, 0.96)",
  scrim: "rgba(244, 246, 236, 0.72)",
  splashBg: "rgba(244, 246, 236, 0.95)",
  gold: "#6a800a",
  goldLight: "#596d06",
  goldBright: "#839d10",
  gold2: "#4a5b05",
  ivory: "#161b0b",
  mute: "#5d6649",
  line: "rgba(89, 109, 6, 0.22)",
  lineSoft: "rgba(89, 109, 6, 0.12)",
  lineBright: "rgba(89, 109, 6, 0.48)",
  no: "#c85252",
  err: "#b83b3b",
  darkText: "#ffffff",
  unmarked: "#c8d1b0",
};

export const COLORS = DARK_COLORS;

export const ThemeContext = createContext({
  mode: "dark",
  colors: DARK_COLORS,
  toggleTheme: () => {},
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
