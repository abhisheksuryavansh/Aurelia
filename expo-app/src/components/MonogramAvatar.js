import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { COLORS, GOLD_GLOW, SERIF } from "../theme";

export default function MonogramAvatar({ name, big = false }) {
  const letter = ((name || "A").trim()[0] || "A").toUpperCase();
  const size = big ? 102 : 34;
  const fontSize = big ? 48 : 16;

  return (
    <View style={[styles.wrap, big && styles.wrapBig, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="sealBg" cx="35%" cy="25%" r="75%">
            <Stop offset="0%" stopColor="#264b3b" />
            <Stop offset="60%" stopColor="#0f2019" />
            <Stop offset="100%" stopColor="#060d0a" />
          </RadialGradient>
          <LinearGradient id="sealGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#faecc7" />
            <Stop offset="50%" stopColor="#d9bd86" />
            <Stop offset="100%" stopColor="#9e7b40" />
          </LinearGradient>
        </Defs>
        <Circle
          cx={50}
          cy={50}
          r={48}
          fill="url(#sealBg)"
          stroke="url(#sealGold)"
          strokeWidth={big ? 2.2 : 3}
        />
        <Circle
          cx={50}
          cy={50}
          r={41}
          fill="none"
          stroke={COLORS.gold}
          strokeOpacity={0.4}
          strokeWidth={1.2}
        />
        <SvgText
          x={50}
          y={big ? 66 : 64}
          textAnchor="middle"
          fill="url(#sealGold)"
          fontSize={big ? 46 : 48}
          fontFamily={SERIF}
          fontWeight="500"
        >
          {letter}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  wrapBig: {
    alignSelf: "center",
    marginBottom: 14,
    ...GOLD_GLOW,
  },
});
