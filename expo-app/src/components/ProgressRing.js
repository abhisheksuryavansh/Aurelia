import React from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { COLORS, SERIF } from "../theme";

export default function ProgressRing({
  done = 0,
  total = 0,
  label = "COMPLETE",
  size = 116,
}) {
  const p = total ? done / total : 0;
  const pct = Math.round(p * 100);
  const C = 2 * Math.PI * 58;

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const isHour = i % 5 === 0;
    return (
      <Path
        key={i}
        d={`M75 6v${isHour ? 7 : 3.5}`}
        stroke={isHour ? COLORS.goldLight : COLORS.gold}
        strokeOpacity={i / 60 < p ? 0.95 : isHour ? 0.35 : 0.16}
        strokeWidth={isHour ? 1.8 : 1.1}
        strokeLinecap="round"
        transform={`rotate(${i * 6} 75 75)`}
      />
    );
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 150 150">
        <Defs>
          <LinearGradient id="goldArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#faecc7" />
            <Stop offset="50%" stopColor="#d9bd86" />
            <Stop offset="100%" stopColor="#9e7b40" />
          </LinearGradient>
          <RadialGradient id="dialBg" cx="50%" cy="35%" r="65%">
            <Stop offset="0%" stopColor="#173126" />
            <Stop offset="70%" stopColor="#0a1510" />
            <Stop offset="100%" stopColor="#060d0a" />
          </RadialGradient>
        </Defs>

        {/* Outer watchmaker bezel */}
        <Circle
          cx={75}
          cy={75}
          r={73}
          fill="url(#dialBg)"
          stroke="url(#goldArc)"
          strokeOpacity={0.55}
          strokeWidth={1}
        />
        {ticks}

        {/* Inner track */}
        <Circle
          cx={75}
          cy={75}
          r={58}
          fill="none"
          stroke="rgba(217, 189, 134, 0.14)"
          strokeWidth={3.5}
        />
        {/* Metallic gold progress arc */}
        <Circle
          cx={75}
          cy={75}
          r={58}
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth={3.8}
          strokeLinecap="round"
          strokeDasharray={`${C * p} ${C}`}
          transform="rotate(-90 75 75)"
        />

        {/* Delicate inner ring */}
        <Circle
          cx={75}
          cy={75}
          r={50}
          fill="none"
          stroke="rgba(217, 189, 134, 0.14)"
          strokeWidth={0.8}
        />

        <SvgText
          x={75}
          y={81}
          textAnchor="middle"
          fill={COLORS.ivory}
          fontSize={32}
          fontFamily={SERIF}
        >
          {`${pct}%`}
        </SvgText>
        <SvgText
          x={75}
          y={100}
          textAnchor="middle"
          fill={COLORS.gold}
          fontSize={7.5}
          letterSpacing={2.8}
        >
          {label}
        </SvgText>
      </Svg>
    </View>
  );
}
