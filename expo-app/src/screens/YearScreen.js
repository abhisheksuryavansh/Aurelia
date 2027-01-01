import React, { useMemo } from "react";
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MON, WD, pad, score } from "../aureliaLogic";
import MonthBackdrop from "../components/MonthBackdrop";
import { COLORS, SERIF, useTheme } from "../theme";

export default function YearScreen({ S, todayStr, onSelectDate }) {
  const { mode, colors: COLORS } = useTheme();
  const isBright = mode === "bright";
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  return (
    <View>
      <ImageBackground
        source={require("../../assets/year-bg.jpg")}
        style={styles.heroCard}
        imageStyle={styles.heroImg}
      >
        <View style={styles.heroScrim} />
        <Text style={styles.eyebrow}>THE YEAR</Text>
        <Text style={styles.title}>Your 2027</Text>
        <Text style={styles.mute}>
          Tap any date to open it.
        </Text>
      </ImageBackground>

      {MON.map((monthName, m) => {
        const firstDay = new Date(2027, m, 1).getDay();
        const daysInMonth = new Date(2027, m + 1, 0).getDate();
        const cells = [];
        for (let i = 0; i < firstDay; i++) cells.push(null);
        for (let d = 1; d <= daysInMonth; d++) cells.push(d);

        return (
          <View key={monthName} style={[styles.card, { overflow: "hidden" }]}>
            <MonthBackdrop monthIndex={m} />
            <Text style={styles.monthTitle}>{monthName}</Text>
            <View style={styles.grid}>
              {WD.map((w) => (
                <Text key={w} style={styles.wd}>
                  {w[0]}
                </Text>
              ))}
              {cells.map((d, idx) => {
                if (!d) return <View key={`e-${idx}`} style={styles.dayCell} />;
                const dateStr = `2027-${pad(m + 1)}-${pad(d)}`;
                const s = score(S, dateStr);
                const r = s.total ? s.y / s.total : 0;
                const isToday = dateStr === todayStr;
                const bg = r
                  ? isBright
                    ? `rgba(93, 120, 0, ${0.24 + r * 0.76})`
                    : `rgba(217, 244, 74, ${0.25 + r * 0.75})`
                  : s.n
                    ? COLORS.no
                    : isBright
                      ? "rgba(255, 255, 255, 0.72)"
                      : "transparent";
                return (
                  <TouchableOpacity
                    key={dateStr}
                    style={[
                      styles.dayCell,
                      styles.dayBtn,
                      { backgroundColor: bg },
                      isToday && styles.todayCell,
                    ]}
                    onPress={() => onSelectDate(dateStr)}
                  >
                    <Text
                      style={[
                        styles.dayNum,
                        r > 0.4 && { color: COLORS.darkText, fontWeight: "600" },
                        !r && s.n && { color: "#ffffff", fontWeight: "600" },
                      ]}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    padding: 16,
    marginTop: 12,
  },
  heroCard: {
    backgroundColor: COLORS.card2,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    borderRadius: 8,
    padding: 20,
    marginTop: 12,
    overflow: "hidden",
  },
  heroImg: {
    borderRadius: 8,
    opacity: 0.72,
  },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.scrim,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: COLORS.gold,
  },
  title: {
    fontFamily: SERIF,
    fontSize: 24,
    color: COLORS.ivory,
    marginTop: 4,
  },
  mute: {
    color: COLORS.mute,
    fontSize: 13,
    marginTop: 4,
  },
  monthTitle: {
    fontFamily: SERIF,
    fontSize: 20,
    color: COLORS.ivory,
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  wd: {
    width: "14.28%",
    textAlign: "center",
    color: COLORS.mute,
    fontSize: 11,
    marginBottom: 6,
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dayBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(217, 189, 134, 0.16)",
  },
  todayCell: {
    borderWidth: 2,
    borderColor: COLORS.ivory,
  },
  dayNum: {
    fontSize: 11.5,
    color: COLORS.ivory,
  },
});
