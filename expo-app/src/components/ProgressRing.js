import React, { useMemo } from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { COLORS, SERIF, useTheme } from "../theme";

export default function ProgressRing({
  done = 0,
  total = 0,
  label = "COMPLETE",
  size = 114,
  onPhoto = false,
}) {
  const { colors: COLORS } = useTheme();
  const textCol = onPhoto ? "#f8faef" : COLORS.ivory;
  const subCol = onPhoto ? "rgba(248, 250, 239, 0.78)" : COLORS.mute;
  const tickCol = onPhoto ? "#d9f44a" : COLORS.gold;
  const p = total ? done / total : 0;
  const pct = Math.round(p * 100);
  const C = 2 * Math.PI * 60;

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const isHour = i % 5 === 0;
    return (
      <Path
        key={i}
        d={`M75 3v${isHour ? 6 : 3}`}
        stroke={tickCol}
        strokeOpacity={i / 60 < p ? 0.95 : 0.22}
        strokeWidth={isHour ? 1.7 : 1.2}
        strokeLinecap="round"
        transform={`rotate(${i * 6} 75 75)`}
      />
    );
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 150 150">
        <Defs>
          <LinearGradient id="limeArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#eefc94" />
            <Stop offset="55%" stopColor="#d9f44a" />
            <Stop offset="100%" stopColor="#9db52a" />
          </LinearGradient>
        </Defs>

        {ticks}

        <Circle
          cx={75}
          cy={75}
          r={60}
          fill="none"
          stroke="rgba(217, 244, 74, 0.16)"
          strokeWidth={3.2}
        />
        <Circle
          cx={75}
          cy={75}
          r={60}
          fill="none"
          stroke="url(#limeArc)"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={`${C * p} ${C}`}
          transform="rotate(-90 75 75)"
        />

        <SvgText
          x={75}
          y={82}
          textAnchor="middle"
          fill={textCol}
          fontSize={34}
          fontFamily={SERIF}
        >
          {`${pct}%`}
        </SvgText>
        <SvgText
          x={75}
          y={102}
          textAnchor="middle"
          fill={subCol}
          fontSize={8}
          letterSpacing={2.8}
        >
          {label}
        </SvgText>
      </Svg>
    </View>
  );
}
