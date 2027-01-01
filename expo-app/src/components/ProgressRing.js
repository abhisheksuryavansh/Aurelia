import React from "react";
import { View } from "react-native";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import { COLORS, SERIF } from "../theme";

export default function ProgressRing({
  done = 0,
  total = 0,
  label = "COMPLETE",
  size = 112,
}) {
  const p = total ? done / total : 0;
  const pct = Math.round(p * 100);
  const C = 2 * Math.PI * 62;
  const ticks = Array.from({ length: 60 }, (_, i) => (
    <Path
      key={i}
      d={`M75 3v${i % 5 ? 3 : 6}`}
      stroke={COLORS.gold}
      strokeOpacity={i / 60 < p ? 0.92 : 0.22}
      strokeWidth={1.5}
      transform={`rotate(${i * 6} 75 75)`}
    />
  ));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 150 150">
        {ticks}
        <Circle
          cx={75}
          cy={75}
          r={62}
          fill="none"
          stroke="rgba(217, 189, 134, 0.16)"
          strokeWidth={3}
        />
        <Circle
          cx={75}
          cy={75}
          r={62}
          fill="none"
          stroke={COLORS.gold}
          strokeWidth={3}
          strokeDasharray={`${C * p} ${C}`}
          transform="rotate(-90 75 75)"
        />
        <SvgText
          x={75}
          y={82}
          textAnchor="middle"
          fill={COLORS.ivory}
          fontSize={34}
          fontFamily={SERIF}
        >
          {`${pct}%`}
        </SvgText>
        <SvgText
          x={75}
          y={102}
          textAnchor="middle"
          fill={COLORS.mute}
          fontSize={8}
          letterSpacing={2.8}
        >
          {label}
        </SvgText>
      </Svg>
    </View>
  );
}
