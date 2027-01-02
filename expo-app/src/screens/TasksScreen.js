import React, { useMemo } from "react";
import { ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MON, mark, pad, range, sched } from "../aureliaLogic";
import { COLORS, SERIF, useTheme } from "../theme";

export default function TasksScreen({
  S,
  month,
  setMonth,
  todayStr,
  uptoStr,
  onToggleMark,
  onAddTask,
}) {
  const { colors: COLORS } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const n = new Date(2027, month + 1, 0).getDate();
  const ds = Array.from({ length: n }, (_, i) => `2027-${pad(month + 1)}-${pad(i + 1)}`);
  const list = S.tasks.filter((t) => ds.some((d) => sched(t, d)));
  const end = ds[n - 1] < uptoStr ? ds[n - 1] : uptoStr;

  return (
    <View>
      <View style={styles.strip}>
        <TouchableOpacity
          style={styles.arrow}
          onPress={() => setMonth(Math.max(0, month - 1))}
        >
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.stripTitle}>{MON[month]} 2027</Text>
        <TouchableOpacity
          style={styles.arrow}
          onPress={() => setMonth(Math.min(11, month + 1))}
        >
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
      </View>

      {!list.length ? (
        <View style={[styles.card, { alignItems: "center" }]}>
          <Text style={styles.cardTitle}>Nothing planned this month</Text>
        </View>
      ) : (
        <ImageBackground
          source={require("../../assets/tasks-bg.jpg")}
          style={styles.card}
          imageStyle={styles.cardImg}
        >
          <View style={styles.cardScrim} />
          <Text style={styles.eyebrow}>HABIT CHART</Text>
          <Text style={styles.cardTitle}>The month at a glance</Text>
          <Text style={styles.mute}>Tap a circle: done, missed, clear.</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator style={{ marginTop: 12 }}>
            <View>
              <View style={styles.row}>
                <Text style={[styles.taskCol, styles.th]}>Task</Text>
                {ds.map((_, i) => (
                  <Text key={i} style={[styles.cellHeader, styles.th]}>
                    {i + 1}
                  </Text>
                ))}
                <Text style={[styles.pctCol, styles.th]}>%</Text>
              </View>
              {list.map((t) => {
                const r = range(S, ds[0], end, t);
                return (
                  <View key={t.id} style={styles.row}>
                    <Text style={styles.taskCol} numberOfLines={1}>
                      {t.name}
                    </Text>
                    {ds.map((d) => {
                      if (!sched(t, d)) {
                        return <View key={d} style={styles.cellSpacer} />;
                      }
                      const m = mark(S, d, t);
                      const disabled = d !== todayStr;
                      return (
                        <TouchableOpacity
                          key={d}
                          disabled={disabled}
                          style={[
                            styles.cellBtn,
                            m === 1 && styles.cellYes,
                            m === -1 && styles.cellNo,
                            disabled && { opacity: 0.55 },
                          ]}
                          onPress={() =>
                            onToggleMark(d, t.id, m === 0 ? 1 : m === 1 ? -1 : 0)
                          }
                        >
                          <Text
                            style={[
                              styles.cellTxt,
                              m === 1 && { color: COLORS.darkText },
                              m === -1 && { color: "#ffffff" },
                            ]}
                          >
                            {m === 1 ? "✓" : m === -1 ? "✕" : ""}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                    <Text style={styles.pctCol}>
                      {r.total ? `${r.pct}%` : "–"}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </ImageBackground>
      )}

      <TouchableOpacity style={styles.cta} onPress={onAddTask}>
        <Text style={styles.ctaText}>ADD A NEW TASK</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  strip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
  },
  stripTitle: {
    fontFamily: SERIF,
    fontSize: 24,
    color: COLORS.ivory,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    color: COLORS.gold,
    fontSize: 22,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    padding: 16,
    marginTop: 12,
    overflow: "hidden",
  },
  cardImg: {
    borderRadius: 6,
    opacity: 1,
  },
  cardScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(12, 16, 6, 0.34)",
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: "#e3f76c",
  },
  cardTitle: {
    fontFamily: SERIF,
    fontSize: 21,
    color: "#f8faef",
    marginTop: 4,
  },
  mute: {
    color: "rgba(248, 250, 239, 0.82)",
    fontSize: 13,
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  th: {
    color: "rgba(248, 250, 239, 0.82)",
    fontSize: 12,
  },
  taskCol: {
    width: 112,
    color: "#f8faef",
    fontSize: 13,
    paddingRight: 8,
  },
  cellHeader: {
    width: 30,
    textAlign: "center",
    marginHorizontal: 2,
  },
  cellSpacer: {
    width: 30,
    height: 28,
    marginHorizontal: 2,
  },
  cellBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 3,
  },
  cellYes: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },
  cellNo: {
    backgroundColor: COLORS.no,
    borderColor: COLORS.no,
  },
  cellTxt: {
    color: COLORS.ivory,
    fontSize: 12,
  },
  pctCol: {
    width: 44,
    textAlign: "right",
    color: "#e3f76c",
    fontSize: 12.5,
  },
  cta: {
    backgroundColor: COLORS.gold,
    borderRadius: 4,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 14,
  },
  ctaText: {
    color: COLORS.darkText,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2.6,
  },
});
