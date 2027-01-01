import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, GOLD_GLOW, SERIF } from "../theme";

export default function ProgressRing({
  done = 0,
  total = 0,
  label = "COMPLETE",
  size = 104,
}) {
  const pct = total ? Math.round((done * 100) / total) : 0;

  return (
    <View
      style={[
        styles.ringBox,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Text style={styles.ringPct}>{pct}%</Text>
      <Text style={styles.ringLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ringBox: {
    borderWidth: 1.5,
    borderColor: COLORS.goldLight,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    ...GOLD_GLOW,
  },
  ringPct: {
    fontFamily: SERIF,
    fontSize: 30,
    color: COLORS.ivory,
  },
  ringLabel: {
    fontSize: 8,
    letterSpacing: 2.2,
    color: COLORS.gold,
    marginTop: 2,
  },
});
