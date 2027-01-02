import { useTheme } from "../theme";
import React, { useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";

const MONTH_IMGS = {
  0: require("../../assets/m1.jpg"),
  1: require("../../assets/year-bg.jpg"),
  2: require("../../assets/m3.jpg"),
  3: require("../../assets/m4.jpg"),
  4: require("../../assets/m5.jpg"),
  5: require("../../assets/m6.jpg"),
  6: require("../../assets/m7.jpg"),
  7: require("../../assets/tasks-bg.jpg"),
  8: require("../../assets/report-bg.jpg"),
  9: require("../../assets/hero-bg.jpg"),
  10: require("../../assets/timer-bg.jpg"),
  11: require("../../assets/m1.jpg"),
};

const MONTH_TINTS = {
  1: "rgba(18, 28, 14, 0.45)",
  7: "rgba(12, 22, 10, 0.48)",
  8: "rgba(24, 20, 8, 0.45)",
  9: "rgba(14, 18, 10, 0.45)",
  10: "rgba(20, 22, 8, 0.48)",
  11: "rgba(10, 16, 22, 0.52)",
};

export default function MonthBackdrop({ monthIndex }) {
  const { mode, colors: COLORS } = useTheme();
  const isBright = mode === "bright";
  const styles = useMemo(() => createStyles(COLORS, isBright), [COLORS, isBright]);
  const source = MONTH_IMGS[monthIndex] || MONTH_IMGS[0];
  const flipped = monthIndex === 11;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Image
        source={source}
        style={[styles.img, flipped && { transform: [{ scaleX: -1 }] }]}
        resizeMode="cover"
      />
      <View
        style={[
          styles.scrim,
          !isBright && MONTH_TINTS[monthIndex]
            ? { backgroundColor: MONTH_TINTS[monthIndex] }
            : null,
        ]}
      />
    </View>
  );
}

const createStyles = (COLORS, isBright) => StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  img: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    opacity: isBright ? 0.88 : 0.62,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: isBright ? "rgba(248, 250, 242, 0.22)" : COLORS.scrim,
  },
});
