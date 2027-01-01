import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { FIRST, add, range, score, streak } from "../aureliaLogic";
import { COLORS, SERIF } from "../theme";

export default function ReportScreen({ S, todayStr, uptoStr }) {
  const end = uptoStr;
  const a = range(S, FIRST, end);
  const st = streak(S, uptoStr, todayStr);
  const open = a.total - a.y - a.n;
  let perfect = 0;
  for (let d = FIRST; d <= end; d = add(d, 1)) {
    const s = score(S, d);
    if (s.total && s.y === s.total) perfect++;
  }

  return (
    <View>
      <View style={styles.hero}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>REPORT</Text>
          <Text style={styles.heroTitle}>Your progress</Text>
          <Text style={styles.quote}>See how far you have come.</Text>
        </View>
        <View style={styles.ringBox}>
          <Text style={styles.ringPct}>{a.pct}%</Text>
          <Text style={styles.ringLabel}>YEAR RATIO</Text>
        </View>
      </View>

      <View style={styles.kpis}>
        {[
          [st.cur, "Streak"],
          [st.best, "Best"],
          [perfect, "Perfect"],
          [a.total, "Planned"],
        ].map(([v, l]) => (
          <View key={l} style={styles.kpiCard}>
            <Text style={styles.kpiVal}>{v}</Text>
            <Text style={styles.kpiLbl}>{l}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Done and missed</Text>
        <View style={styles.splitRow}>
          <Text style={styles.splitItem}>
            <Text style={{ color: COLORS.gold }}>● </Text>Done {a.y}
          </Text>
          <Text style={styles.splitItem}>
            <Text style={{ color: COLORS.no }}>● </Text>Missed {a.n}
          </Text>
          <Text style={styles.splitItem}>
            <Text style={{ color: COLORS.unmarked }}>● </Text>Unmarked {open}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Each task</Text>
        {!S.tasks.length ? (
          <Text style={styles.mute}>No tasks yet.</Text>
        ) : (
          S.tasks.map((t) => {
            const r = range(S, FIRST, end, t);
            const k = streak(S, uptoStr, todayStr, t);
            return (
              <View key={t.id} style={styles.taskBlock}>
                <View style={styles.row}>
                  <Text style={styles.taskName}>
                    {t.name}{" "}
                    <Text style={styles.mute}>
                      · streak {k.cur}, best {k.best}
                    </Text>
                  </Text>
                  <Text style={styles.taskPct}>
                    {r.y}/{r.total} · {r.pct}%
                  </Text>
                </View>
                <View style={styles.bar}>
                  <View style={[styles.barFill, { width: `${r.pct}%` }]} />
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.card2,
    marginTop: 12,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: COLORS.gold,
  },
  heroTitle: {
    fontFamily: SERIF,
    fontSize: 28,
    color: COLORS.ivory,
    marginVertical: 4,
  },
  quote: {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontSize: 15,
    color: "#cdd3ca",
  },
  ringBox: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: COLORS.gold,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.bg,
  },
  ringPct: {
    fontFamily: SERIF,
    fontSize: 26,
    color: COLORS.ivory,
  },
  ringLabel: {
    fontSize: 7.5,
    letterSpacing: 1.8,
    color: COLORS.mute,
  },
  kpis: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  kpiCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: COLORS.card,
  },
  kpiVal: {
    fontFamily: SERIF,
    fontSize: 24,
    color: COLORS.gold,
  },
  kpiLbl: {
    fontSize: 9.5,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    color: COLORS.mute,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    padding: 16,
    marginTop: 12,
  },
  cardTitle: {
    fontFamily: SERIF,
    fontSize: 21,
    color: COLORS.ivory,
    marginBottom: 8,
  },
  splitRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  splitItem: {
    color: COLORS.ivory,
    fontSize: 14,
  },
  mute: {
    color: COLORS.mute,
    fontSize: 13,
  },
  taskBlock: {
    marginTop: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  taskName: {
    flex: 1,
    color: COLORS.ivory,
    fontSize: 14,
  },
  taskPct: {
    color: COLORS.gold,
    fontSize: 13.5,
  },
  bar: {
    height: 4,
    backgroundColor: "rgba(217, 189, 134, 0.14)",
    marginTop: 6,
    borderRadius: 2,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: COLORS.gold,
  },
});
