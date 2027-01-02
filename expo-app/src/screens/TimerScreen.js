import React, { useMemo, useEffect, useState } from "react";
import {
  Alert,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { pad } from "../aureliaLogic";
import { COLORS, GOLD_GLOW, LUXURY_SHADOW, SERIF, useTheme } from "../theme";

function FootprintsIcon({ size = 34, color }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8.5 3.5C6.8 3.5 5.5 5.2 5.5 7.4c0 1.9.9 3.6 2.2 3.9 1.4.3 2.7-1.1 2.7-3.4 0-2.3-.7-4.4-1.9-4.4ZM7.8 13.2c-1.2 0-2.1.8-2.1 2 0 1.3.9 2.3 2.1 2.3s2.1-1 2.1-2.3c0-1.2-.9-2-2.1-2ZM15.5 6.5c-1.2 0-1.9 2.1-1.9 4.4 0 2.3 1.3 3.7 2.7 3.4 1.3-.3 2.2-2 2.2-3.9 0-2.2-1.3-3.9-3-3.9ZM16.2 16.2c-1.2 0-2.1.8-2.1 2 0 1.3.9 2.3 2.1 2.3s2.1-1 2.1-2.3c0-1.2-.9-2-2.1-2Z"
        fill={color}
      />
    </Svg>
  );
}

const fmtSw = (ms) => {
  const t = Math.max(0, Math.floor(ms / 10));
  const cs = t % 100;
  const s = Math.floor(t / 100) % 60;
  const m = Math.floor(t / 6000) % 60;
  const h = Math.floor(t / 360000);
  return `${h ? `${pad(h)}:` : ""}${pad(m)}:${pad(s)}.${pad(cs)}`;
};

const fmtCd = (ms) => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  const sec = s % 60;
  const m = Math.floor(s / 60) % 60;
  const h = Math.floor(s / 3600);
  return `${h ? `${pad(h)}:` : ""}${pad(m)}:${pad(sec)}`;
};

export default function TimerScreen({
  steps = 0,
  stepGoal = 10000,
  stepStatus = "Counting steps continuously today",
  onChangeGoal,
  onResetSteps,
  aiTimerCmd = null,
}) {
  const { colors: COLORS } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const [mode, setMode] = useState("stopwatch");
  const [swRun, setSwRun] = useState(false);
  const [swBase, setSwBase] = useState(0);
  const [swStart, setSwStart] = useState(0);
  const [laps, setLaps] = useState([]);

  const [cdRun, setCdRun] = useState(false);
  const [cdTotal, setCdTotal] = useState(25 * 60000);
  const [cdLeft, setCdLeft] = useState(25 * 60000);
  const [cdEnd, setCdEnd] = useState(0);
  const [minIn, setMinIn] = useState("25");
  const [secIn, setSecIn] = useState("0");
  const [customGoal, setCustomGoal] = useState(String(stepGoal));
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!aiTimerCmd) return;
    if (aiTimerCmd.type === "start_timer") {
      if (aiTimerCmd.mode === "stopwatch") {
        setMode("stopwatch");
        setCdRun(false);
        setSwStart(Date.now());
        setSwRun(true);
      } else {
        const m = Math.max(0, Math.min(999, Number(aiTimerCmd.minutes) || 0));
        const s = Math.max(0, Math.min(59, Number(aiTimerCmd.seconds) || 0));
        const total = (m * 60 + s) * 1000 || 25 * 60000;
        setMode("countdown");
        setSwRun(false);
        setMinIn(String(Math.floor(total / 60000)));
        setSecIn(String(Math.floor((total % 60000) / 1000)));
        setCdTotal(total);
        setCdLeft(total);
        setCdEnd(Date.now() + total);
        setCdRun(true);
      }
    } else if (aiTimerCmd.type === "stop_timer") {
      if (swRun) {
        setSwBase((b) => b + (Date.now() - swStart));
        setSwRun(false);
      }
      if (cdRun) {
        setCdLeft(Math.max(0, cdEnd - Date.now()));
        setCdRun(false);
      }
    }
  }, [aiTimerCmd?.id]);

  useEffect(() => {
    if (!swRun && !cdRun) return;
    const id = setInterval(() => {
      if (cdRun && cdEnd - Date.now() <= 0) {
        setCdRun(false);
        setCdLeft(0);
        Vibration.vibrate([0, 300, 150, 300]);
        Alert.alert("Aurelia Timer", "Countdown finished!");
      }
      setTick((t) => t + 1);
    }, 50);
    return () => clearInterval(id);
  }, [swRun, cdRun, cdEnd]);

  const swMs = swRun ? swBase + (Date.now() - swStart) : swBase;
  const cdMs = cdRun ? Math.max(0, cdEnd - Date.now()) : cdLeft;
  const pct = cdTotal ? Math.max(0, Math.min(100, (cdMs * 100) / cdTotal)) : 0;

  const applyCustom = (mStr, sStr) => {
    const m = Math.max(0, Math.min(999, parseInt(mStr, 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(sStr, 10) || 0));
    const total = (m * 60 + s) * 1000;
    setCdTotal(total);
    setCdLeft(total);
  };

  return (
    <View>
      <ImageBackground
        source={require("../../assets/timer-bg.jpg")}
        style={styles.hero}
        imageStyle={styles.heroImg}
      >
        <View style={styles.heroScrim} />
        <Text style={styles.eyebrow}>FOCUS & FLOW</Text>
        <Text style={styles.heroTitle}>Timer & Steps</Text>
        <Text style={styles.quote}>“Guard your minutes and the hours will take care of themselves.”</Text>
      </ImageBackground>

      <View style={styles.chips}>
        {[
          ["stopwatch", "Stopwatch"],
          ["countdown", "Countdown"],
          ["steps", "Steps"],
        ].map(([k, l]) => (
          <TouchableOpacity
            key={k}
            style={[styles.chip, mode === k && styles.chipOn]}
            onPress={() => setMode(k)}
          >
            <Text style={[styles.chipText, mode === k && styles.chipTextOn]}>
              {l}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === "stopwatch" ? (
        <>
          <View style={[styles.card, { alignItems: "center" }]}>
            <Text style={styles.eyebrow}>STOPWATCH</Text>
            <Text style={styles.display}>{fmtSw(swMs)}</Text>
            <View style={styles.acts}>
              <TouchableOpacity
                style={styles.ctaSmall}
                onPress={() => {
                  if (swRun) {
                    setSwBase(swMs);
                    setSwRun(false);
                  } else {
                    setSwStart(Date.now());
                    setSwRun(true);
                  }
                }}
              >
                <Text style={styles.ctaText}>{swRun ? "PAUSE" : "START"}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.pill}
                disabled={!swRun && !swMs}
                onPress={() => {
                  if (!swMs) return;
                  const prev = laps[0] ? laps[0].total : 0;
                  setLaps([{ total: swMs, split: swMs - prev }, ...laps]);
                }}
              >
                <Text style={styles.pillText}>LAP</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.pill}
                onPress={() => {
                  setSwRun(false);
                  setSwBase(0);
                  setSwStart(0);
                  setLaps([]);
                }}
              >
                <Text style={styles.pillText}>RESET</Text>
              </TouchableOpacity>
            </View>
          </View>

          {laps.length ? (
            <View style={styles.card}>
              <Text style={styles.eyebrow}>LAPS</Text>
              {laps.map((l, i) => (
                <View key={i} style={styles.lapRow}>
                  <Text style={styles.lapTxt}>Lap {laps.length - i}</Text>
                  <Text style={styles.mute}>+{fmtSw(l.split)}</Text>
                  <Text style={{ color: COLORS.gold }}>{fmtSw(l.total)}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </>
      ) : mode === "countdown" ? (
        <View style={[styles.card, { alignItems: "center" }]}>
          <Text style={styles.eyebrow}>COUNTDOWN</Text>
          <Text style={styles.display}>{fmtCd(cdMs)}</Text>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${pct}%` }]} />
          </View>

          <View style={[styles.chips, { marginTop: 14 }]}>
            {[5, 10, 15, 25, 45].map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.chip, cdTotal === m * 60000 && styles.chipOn]}
                onPress={() => {
                  setCdRun(false);
                  setCdTotal(m * 60000);
                  setCdLeft(m * 60000);
                  setMinIn(String(m));
                  setSecIn("0");
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    cdTotal === m * 60000 && styles.chipTextOn,
                  ]}
                >
                  {m} min
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputs}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLbl}>MINUTES</Text>
              <TextInput
                style={styles.input}
                editable={!cdRun}
                keyboardType="number-pad"
                value={minIn}
                onChangeText={(v) => {
                  setMinIn(v);
                  applyCustom(v, secIn);
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLbl}>SECONDS</Text>
              <TextInput
                style={styles.input}
                editable={!cdRun}
                keyboardType="number-pad"
                value={secIn}
                onChangeText={(v) => {
                  setSecIn(v);
                  applyCustom(minIn, v);
                }}
              />
            </View>
          </View>

          <View style={[styles.acts, { marginTop: 16 }]}>
            <TouchableOpacity
              style={styles.ctaSmall}
              onPress={() => {
                if (cdRun) {
                  setCdLeft(cdMs);
                  setCdRun(false);
                } else {
                  if (!cdLeft) return;
                  setCdEnd(Date.now() + cdLeft);
                  setCdRun(true);
                }
              }}
            >
              <Text style={styles.ctaText}>{cdRun ? "PAUSE" : "START"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pill}
              onPress={() => {
                setCdRun(false);
                setCdLeft(cdTotal);
              }}
            >
              <Text style={styles.pillText}>RESET</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={[styles.card, { alignItems: "center" }]}>
          <Text style={styles.eyebrow}>DAILY STEP COUNTER</Text>
          <View style={styles.stepRow}>
            <FootprintsIcon size={36} color={COLORS.goldLight} />
            <Text style={[styles.display, { marginVertical: 0 }]}>
              {steps.toLocaleString()}
            </Text>
          </View>
          <Text style={styles.mute}>
            {Math.min(100, Math.round((steps * 100) / stepGoal))}% of{" "}
            {stepGoal.toLocaleString()} steps goal
          </Text>
          <View style={[styles.bar, { marginTop: 12 }]}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.min(100, (steps * 100) / stepGoal)}%` },
              ]}
            />
          </View>

          <View style={styles.stepStats}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{(steps * 0.00076).toFixed(2)}</Text>
              <Text style={styles.statLbl}>KM</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{Math.round(steps * 0.04)}</Text>
              <Text style={styles.statLbl}>KCAL</Text>
            </View>
          </View>

          <View style={[styles.chips, { marginTop: 14 }]}>
            {[5000, 8000, 10000, 12000].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, stepGoal === g && styles.chipOn]}
                onPress={() => {
                  setCustomGoal(String(g));
                  onChangeGoal?.(g);
                }}
              >
                <Text style={[styles.chipText, stepGoal === g && styles.chipTextOn]}>
                  {g / 1000}k
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.goalInputRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={customGoal}
              onChangeText={(v) => setCustomGoal(v.replace(/\D/g, "").slice(0, 6))}
              keyboardType="number-pad"
              placeholder="Custom goal (e.g. 7500)"
              placeholderTextColor={COLORS.mute}
            />
            <TouchableOpacity
              style={styles.pill}
              onPress={() => {
                const g = parseInt(customGoal, 10);
                if (g >= 100) onChangeGoal?.(g);
              }}
            >
              <Text style={styles.pillText}>SET GOAL</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.mute, { marginTop: 12, textAlign: "center" }]}>
            {stepStatus}
          </Text>

          <TouchableOpacity
            style={[styles.pill, { marginTop: 12 }]}
            onPress={onResetSteps}
          >
            <Text style={styles.pillText}>RESET TODAY</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  hero: {
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.card2,
    marginTop: 12,
    overflow: "hidden",
  },
  heroImg: {
    borderRadius: 8,
    opacity: 1,
  },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(12, 16, 6, 0.28)",
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: "#e3f76c",
  },
  heroTitle: {
    fontFamily: SERIF,
    fontSize: 28,
    color: "#f8faef",
    marginVertical: 4,
  },
  quote: {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontSize: 15,
    color: "rgba(248, 250, 239, 0.88)",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipOn: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },
  chipText: {
    color: COLORS.ivory,
    fontSize: 13,
  },
  chipTextOn: {
    color: COLORS.darkText,
    fontWeight: "600",
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderTopColor: COLORS.lineBright,
    borderRadius: 10,
    padding: 22,
    marginTop: 14,
    ...LUXURY_SHADOW,
  },
  display: {
    fontFamily: SERIF,
    fontSize: 54,
    color: COLORS.goldLight,
    marginVertical: 14,
    fontVariant: ["tabular-nums"],
  },
  bar: {
    width: "100%",
    maxWidth: 280,
    height: 4,
    backgroundColor: "rgba(217, 189, 134, 0.16)",
    borderRadius: 2,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: COLORS.gold,
  },
  inputs: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    maxWidth: 240,
    marginTop: 14,
  },
  inputLbl: {
    fontSize: 9.5,
    letterSpacing: 2,
    color: COLORS.mute,
    textAlign: "center",
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    paddingVertical: 8,
    color: COLORS.ivory,
    fontSize: 17,
    textAlign: "center",
  },
  acts: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  ctaSmall: {
    backgroundColor: COLORS.goldLight,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.goldBright,
    paddingVertical: 12,
    paddingHorizontal: 26,
    ...GOLD_GLOW,
  },
  ctaText: {
    color: COLORS.darkText,
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 2.6,
  },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 40,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  pillText: {
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 1.8,
  },
  lapRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  lapTxt: {
    color: COLORS.ivory,
    fontSize: 14,
  },
  mute: {
    color: COLORS.mute,
    fontSize: 13.5,
  },
  stepStats: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    width: "100%",
    maxWidth: 260,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 14,
  },
  goalInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
    maxWidth: 260,
    marginTop: 12,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: COLORS.bg,
  },
  statVal: {
    fontFamily: SERIF,
    fontSize: 22,
    color: COLORS.gold,
  },
  statLbl: {
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: COLORS.mute,
    marginTop: 2,
  },
});
