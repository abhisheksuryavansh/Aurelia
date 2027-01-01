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
  card2: "#ebf1d8",
  cardHighlight: "#e3f0b8",
  taskDoneBg: "#e7f2c2",
  navBg: "rgba(244, 246, 236, 0.96)",
  scrim: "rgba(248, 250, 242, 0.44)",
  splashBg: "rgba(244, 246, 236, 0.95)",
  gold: "#5d7800",
  goldLight: "#4a6100",
  goldBright: "#82a800",
  gold2: "#3d5200",
  ivory: "#141908",
  mute: "#4f593b",
  line: "rgba(74, 97, 0, 0.24)",
  lineSoft: "rgba(74, 97, 0, 0.14)",
  lineBright: "rgba(74, 97, 0, 0.56)",
  no: "#c94646",
  err: "#b83b3b",
  darkText: "#ffffff",
  unmarked: "#b5c294",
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
