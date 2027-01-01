import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { COLORS, GOLD_GLOW, SERIF } from "../theme";

export default function MonogramAvatar({ name, big = false }) {
  const letter = ((name || "A").trim()[0] || "A").toUpperCase();
  const size = big ? 104 : 36;

  return (
    <View style={[styles.wrap, big && styles.wrapBig, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="sealBg" cx="35%" cy="25%" r="75%">
            <Stop offset="0%" stopColor="#2e3616" />
            <Stop offset="62%" stopColor="#14170d" />
            <Stop offset="100%" stopColor="#080a04" />
          </RadialGradient>
          <LinearGradient id="sealLime" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#f7ffc0" />
            <Stop offset="50%" stopColor="#d9f44a" />
            <Stop offset="100%" stopColor="#8fa81e" />
          </LinearGradient>
        </Defs>

        {/* Outer designer bezel */}
        <Circle
          cx={50}
          cy={50}
          r={48}
          fill="url(#sealBg)"
          stroke="url(#sealLime)"
          strokeWidth={big ? 2.2 : 2.8}
        />

        {/* Filigree inner dashed & solid rings */}
        <Circle
          cx={50}
          cy={50}
          r={42}
          fill="none"
          stroke={COLORS.gold}
          strokeOpacity={0.38}
          strokeWidth={1}
          strokeDasharray="3 3"
        />

        {/* Cardinal designer diamond accents */}
        <Path
          d="M50 5 L52.5 9 L50 13 L47.5 9 Z M50 87 L52.5 91 L50 95 L47.5 91 Z M5 50 L9 47.5 L13 50 L9 52.5 Z M87 50 L91 47.5 L95 50 L91 52.5 Z"
          fill="url(#sealLime)"
          fillOpacity={0.85}
        />

        {/* Decorative swash underline */}
        <Path
          d="M32 74 Q50 80 68 74"
          fill="none"
          stroke="url(#sealLime)"
          strokeOpacity={0.65}
          strokeWidth={1.6}
          strokeLinecap="round"
        />

        {/* Designer italic serif monogram */}
        <SvgText
          x={49}
          y={big ? 65 : 64}
          textAnchor="middle"
          fill="url(#sealLime)"
          fontSize={big ? 48 : 50}
          fontFamily={SERIF}
          fontStyle="italic"
          fontWeight="700"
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
