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

  return (
    <View style={[styles.wrap, big && styles.wrapBig, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="sealBg" cx="35%" cy="25%" r="75%">
            <Stop offset="0%" stopColor="#2a3116" />
            <Stop offset="65%" stopColor="#14170d" />
            <Stop offset="100%" stopColor="#090b05" />
          </RadialGradient>
          <LinearGradient id="sealLime" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#eefc94" />
            <Stop offset="55%" stopColor="#d9f44a" />
            <Stop offset="100%" stopColor="#9db52a" />
          </LinearGradient>
        </Defs>
        <Circle
          cx={50}
          cy={50}
          r={48}
          fill="url(#sealBg)"
          stroke="url(#sealLime)"
          strokeWidth={big ? 2.2 : 3}
        />
        <Circle
          cx={50}
          cy={50}
          r={41}
          fill="none"
          stroke={COLORS.gold}
          strokeOpacity={0.35}
          strokeWidth={1.2}
        />
        <SvgText
          x={50}
          y={big ? 66 : 64}
          textAnchor="middle"
          fill="url(#sealLime)"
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
