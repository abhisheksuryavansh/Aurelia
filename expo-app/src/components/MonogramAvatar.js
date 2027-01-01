import React, { useMemo } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { COLORS, GOLD_GLOW, useTheme } from "../theme";

const CURSIVE = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
  default: "cursive",
});

export default function MonogramAvatar({ name, big = false }) {
  const { colors: COLORS } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const letter = ((name || "A").trim()[0] || "A").toUpperCase();
  const size = big ? 98 : 34;

  return (
    <View
      style={[
        styles.outer,
        big && styles.outerBig,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.letter, big ? styles.letterBig : styles.letterSmall]}>
        {letter}
      </Text>
    </View>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  outer: {
    borderWidth: 1.4,
    borderColor: COLORS.goldLight,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  outerBig: {
    borderWidth: 2,
    alignSelf: "center",
    marginBottom: 14,
    ...GOLD_GLOW,
  },
  letter: {
    fontFamily: CURSIVE,
    color: COLORS.goldLight,
    textAlign: "center",
  },
  letterSmall: {
    fontSize: 20,
    lineHeight: 24,
  },
  letterBig: {
    fontSize: 54,
    lineHeight: 62,
  },
});
