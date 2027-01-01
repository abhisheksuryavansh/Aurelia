import React from "react";
import Svg, {
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export function AureliaLotus({ size = 24 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id="lotusGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#faecc7" />
          <Stop offset="50%" stopColor="#d9bd86" />
          <Stop offset="100%" stopColor="#9e7b40" />
        </LinearGradient>
      </Defs>
      <Path
        d="M32 8C27 18 24 28 32 42C40 28 37 18 32 8Z"
        stroke="url(#lotusGold)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <Path
        d="M14 20C14 31 20 39 30 43C26 32 22 24 14 20Z"
        stroke="url(#lotusGold)"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <Path
        d="M50 20C50 31 44 39 34 43C38 32 42 24 50 20Z"
        stroke="url(#lotusGold)"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <Path
        d="M20 49C25 52 39 52 44 49"
        stroke="url(#lotusGold)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function MountainBackdrop({ width = 360, height = 160 }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMax slice"
    >
      <Defs>
        <RadialGradient id="sunGlow" cx="76%" cy="28%" r="55%">
          <Stop offset="0%" stopColor="#f4e2b8" stopOpacity="0.28" />
          <Stop offset="45%" stopColor="#d9bd86" stopOpacity="0.1" />
          <Stop offset="100%" stopColor="#0c1813" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="peakBack" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#1d3d2f" stopOpacity="0.7" />
          <Stop offset="100%" stopColor="#09130f" stopOpacity="0.95" />
        </LinearGradient>
        <LinearGradient id="peakFront" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#13291f" stopOpacity="0.9" />
          <Stop offset="100%" stopColor="#07100c" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={width} height={height} fill="url(#sunGlow)" />
      <Path
        d={`M0 ${height} L0 ${height * 0.62} L${width * 0.28} ${height * 0.42} L${width * 0.52} ${height * 0.58} L${width * 0.78} ${height * 0.26} L${width} ${height * 0.5} L${width} ${height} Z`}
        fill="url(#peakBack)"
      />
      <Path
        d={`M0 ${height} L0 ${height * 0.74} L${width * 0.2} ${height * 0.62} L${width * 0.44} ${height * 0.76} L${width * 0.68} ${height * 0.52} L${width * 0.9} ${height * 0.7} L${width} ${height * 0.64} L${width} ${height} Z`}
        fill="url(#peakFront)"
      />
      <Path
        d={`M${width * 0.68} ${height * 0.52} L${width * 0.78} ${height * 0.26} L${width} ${height * 0.5}`}
        stroke="#f4e2b8"
        strokeOpacity="0.24"
        strokeWidth="1.2"
        fill="none"
      />
    </Svg>
  );
}
