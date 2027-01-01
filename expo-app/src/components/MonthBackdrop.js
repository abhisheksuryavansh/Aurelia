import React from "react";
import { Image, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

const MONTH_IMGS = {
  0: require("../../assets/m1.jpg"),
  2: require("../../assets/m3.jpg"),
  3: require("../../assets/m4.jpg"),
  4: require("../../assets/m5.jpg"),
  5: require("../../assets/m6.jpg"),
  6: require("../../assets/m7.jpg"),
};

export default function MonthBackdrop({ monthIndex }) {
  if (MONTH_IMGS[monthIndex]) {
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Image source={MONTH_IMGS[monthIndex]} style={styles.img} resizeMode="cover" />
        <View style={styles.scrim} />
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 320 220"
        preserveAspectRatio="xMidYMax slice"
      >
        <Defs>
          <RadialGradient id={`g${monthIndex}`} cx="80%" cy="22%" r="65%">
            <Stop offset="0%" stopColor="#d9f44a" stopOpacity="0.24" />
            <Stop offset="50%" stopColor="#9db52a" stopOpacity="0.08" />
            <Stop offset="100%" stopColor="#0b0d06" stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={`b${monthIndex}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#1e2412" stopOpacity="0.85" />
            <Stop offset="100%" stopColor="#0b0d06" stopOpacity="0.98" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="320" height="220" fill={`url(#g${monthIndex})`} />

        {monthIndex === 1 ? (
          <>
            <Circle cx="262" cy="48" r="20" fill="#eefc94" fillOpacity="0.22" />
            <Circle cx="270" cy="44" r="17" fill="#14170d" />
            <Path d="M0 170 Q80 150 160 172 T320 165 L320 220 L0 220 Z" fill={`url(#b${monthIndex})`} />
            <Path d="M0 190 Q90 174 180 192 T320 186" stroke="#d9f44a" strokeOpacity="0.22" strokeWidth="1.2" fill="none" />
          </>
        ) : monthIndex === 2 ? (
          <>
            <Path d="M250 220 Q245 140 285 60" stroke="#d9f44a" strokeOpacity="0.28" strokeWidth="2" fill="none" />
            <Path d="M262 150 Q295 130 302 104 Q270 112 262 150 Z" fill="#d9f44a" fillOpacity="0.16" />
            <Path d="M255 120 Q222 100 220 74 Q252 84 255 120 Z" fill="#d9f44a" fillOpacity="0.14" />
            <Path d="M275 88 Q304 68 310 44 Q282 54 275 88 Z" fill="#eefc94" fillOpacity="0.18" />
          </>
        ) : monthIndex === 3 ? (
          <>
            <Path d="M180 178 Q245 162 310 178 Q245 194 180 178 Z" stroke="#d9f44a" strokeOpacity="0.22" strokeWidth="1.2" fill="none" />
            <Path d="M205 178 Q245 168 285 178 Q245 188 205 178 Z" stroke="#eefc94" strokeOpacity="0.26" strokeWidth="1" fill="none" />
            <Path d="M245 110 Q235 135 245 155 Q255 135 245 110 Z" fill="#d9f44a" fillOpacity="0.22" />
            <Path d="M225 128 Q232 146 245 155 Q238 136 225 128 Z" fill="#d9f44a" fillOpacity="0.16" />
            <Path d="M265 128 Q258 146 245 155 Q252 136 265 128 Z" fill="#d9f44a" fillOpacity="0.16" />
          </>
        ) : monthIndex === 4 ? (
          <>
            <Circle cx="264" cy="70" r="24" fill="#d9f44a" fillOpacity="0.18" />
            <Path d="M0 168 Q95 118 195 160 T320 142 L320 220 L0 220 Z" fill={`url(#b${monthIndex})`} />
            <Path d="M120 194 Q215 148 320 176 L320 220 L120 220 Z" fill="#1a1f10" fillOpacity="0.9" />
          </>
        ) : monthIndex === 5 ? (
          <>
            <Path d="M260 40 L210 140 M260 40 L260 155 M260 40 L305 135" stroke="#d9f44a" strokeOpacity="0.16" strokeWidth="1.5" />
            <Path d="M0 140 L75 115 L140 165 L220 95 L285 130 L320 105 L320 220 L0 220 Z" fill={`url(#b${monthIndex})`} />
          </>
        ) : monthIndex === 6 ? (
          <>
            <Path d="M40 70 Q130 20 210 65 T320 45" stroke="#d9f44a" strokeOpacity="0.28" strokeWidth="10" strokeLinecap="round" fill="none" />
            <Path d="M90 95 Q180 48 265 88" stroke="#eefc94" strokeOpacity="0.18" strokeWidth="5" strokeLinecap="round" fill="none" />
            <Circle cx="240" cy="36" r="2" fill="#eefc94" fillOpacity="0.7" />
            <Circle cx="285" cy="58" r="2.2" fill="#eefc94" fillOpacity="0.6" />
            <Circle cx="195" cy="42" r="1.5" fill="#d9f44a" fillOpacity="0.6" />
          </>
        ) : monthIndex === 7 ? (
          <>
            <Path d="M242 220 L246 40 M266 220 L264 25 M290 220 L294 55" stroke="#d9f44a" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
            <Path d="M246 110 Q225 98 220 84 Q240 90 246 110 Z" fill="#d9f44a" fillOpacity="0.18" />
            <Path d="M265 85 Q286 72 292 58 Q272 65 265 85 Z" fill="#eefc94" fillOpacity="0.18" />
          </>
        ) : monthIndex === 8 ? (
          <>
            <Path d="M235 65 Q255 50 265 72 Q245 85 235 65 Z" fill="#d9f44a" fillOpacity="0.25" />
            <Path d="M275 110 Q298 98 302 120 Q280 130 275 110 Z" fill="#eefc94" fillOpacity="0.2" />
            <Path d="M210 140 Q232 132 234 150 Q216 156 210 140 Z" fill="#d9f44a" fillOpacity="0.18" />
            <Path d="M0 180 Q160 155 320 185 L320 220 L0 220 Z" fill={`url(#b${monthIndex})`} />
          </>
        ) : monthIndex === 9 ? (
          <>
            <Path d="M180 220 L235 75 L320 220 Z" fill={`url(#b${monthIndex})`} />
            <Path d="M250 110 L250 215 M260 118 L260 215 M270 128 L270 215" stroke="#d9f44a" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : monthIndex === 10 ? (
          <>
            <Rect x="246" y="60" width="28" height="38" rx="6" fill="#d9f44a" fillOpacity="0.24" stroke="#eefc94" strokeOpacity="0.45" strokeWidth="1.2" />
            <Path d="M215 170 Q260 158 305 170" stroke="#d9f44a" strokeOpacity="0.28" strokeWidth="1.2" fill="none" />
            <Path d="M195 184 Q260 168 320 184" stroke="#d9f44a" strokeOpacity="0.16" strokeWidth="1" fill="none" />
          </>
        ) : (
          <>
            <Path d="M140 220 L235 58 L320 220 Z" fill={`url(#b${monthIndex})`} />
            <Path d="M235 58 L210 102 L228 96 L242 110 L264 94 Z" fill="#eefc94" fillOpacity="0.22" />
            <Circle cx="275" cy="38" r="2.2" fill="#eefc94" fillOpacity="0.8" />
            <Circle cx="195" cy="48" r="1.8" fill="#d9f44a" fillOpacity="0.7" />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  img: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.45,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(11, 13, 6, 0.55)",
  },
});
