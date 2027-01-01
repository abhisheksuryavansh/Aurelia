import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Rect, Text as SvgText } from "react-native-svg";
import {
  FIRST,
  MON,
  WD,
  add,
  iso,
  pad,
  periods,
  range,
  score,
  streak,
} from "../aureliaLogic";
import ProgressRing from "../components/ProgressRing";
import { COLORS, GOLD_GLOW, LUXURY_SHADOW, SERIF } from "../theme";

function BarChart({ items }) {
  const w = 320;
  const step = w / items.length;
  return (
    <Svg width="100%" height={140} viewBox={`0 0 ${w} 150`}>
      {items.map(([label, pct], i) => {
        const x = i * step + step * 0.22;
        const bw = step * 0.56;
        const bh = pct == null ? 0 : pct * 1.05;
        return (
          <React.Fragment key={label}>
            <Rect
              x={x}
              y={18}
              width={bw}
              height={105}
              fill="rgba(217, 189, 134, 0.08)"
              rx={2}
            />
            <Rect
              x={x}
              y={123 - bh}
              width={bw}
              height={bh}
              fill={COLORS.gold}
              rx={2}
            />
            {pct != null ? (
              <SvgText
                x={x + bw / 2}
                y={13}
                textAnchor="middle"
                fill={COLORS.mute}
                fontSize={9}
              >
                {pct}
              </SvgText>
            ) : null}
            <SvgText
              x={x + bw / 2}
              y={140}
              textAnchor="middle"
              fill={COLORS.mute}
              fontSize={9.5}
            >
              {label}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

export default function ReportScreen({ S, todayStr, uptoStr }) {
  const end = uptoStr;
  const a = range(S, FIRST, end);
  const st = streak(S, uptoStr, todayStr);
  const open = a.total - a.y - a.n;
  let perfect = 0;
  const wk = Array.from({ length: 7 }, () => [0, 0]);
  for (let d = FIRST; d <= end; d = add(d, 1)) {
    const s = score(S, d);
    if (s.total && s.y === s.total) perfect++;
    const w = wk[new Date(`${d}T12:00:00`).getDay()];
    w[0] += s.y;
    w[1] += s.total;
  }

  let off = 0;
  const C = 2 * Math.PI * 46;
  const arcs = [
    [a.y, COLORS.gold],
    [a.n, COLORS.no],
    [open, COLORS.unmarked],
  ].map(([v, c], idx) => {
    const len = a.total ? (C * v) / a.total : 0;
    const node = (
      <Circle
        key={idx}
        cx={65}
        cy={65}
        r={46}
        fill="none"
        stroke={c}
        strokeWidth={16}
        strokeDasharray={`${len} ${C}`}
        strokeDashoffset={-off}
        transform="rotate(-90 65 65)"
      />
    );
    off += len;
    return node;
  });

  const partScore = (from, to, p) => {
    let y = 0;
    let total = 0;
    S.tasks
      .filter((t) => t.part === p)
      .forEach((t) => {
        const r = range(S, from, to, t);
        y += r.y;
        total += r.total;
      });
    return total ? `${y}/${total} · ${Math.round((y * 100) / total)}%` : "–";
  };

  return (
    <View>
      <View style={styles.heroOuter}>
        <View style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>REPORT</Text>
            <Text style={styles.heroTitle}>Your progress</Text>
            <Text style={styles.quote}>See how far you have come.</Text>
          </View>
          <ProgressRing done={a.y} total={a.total} label="YEAR RATIO" size={114} />
        </View>
      </View>

      <View style={styles.streakBanner}>
        <Text style={styles.streakTrophy}>🏆</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.streakTitle}>
            {st.cur > 0 ? "Perfect Streak!" : "Start Your Winning Streak"}
          </Text>
          <Text style={styles.mute}>
            {st.cur > 0
              ? `${st.cur} day${st.cur > 1 ? "s" : ""} in a row · Best record ${st.best}`
              : "Complete all today’s habits to ignite your streak"}
          </Text>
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
        <Text style={styles.eyebrow}>YOUR SCORE</Text>
        <Text style={styles.cardTitle}>Day, night, week, month, year</Text>
        <View style={styles.tblHead}>
          <Text style={[styles.tblCell, { flex: 1, textAlign: "left" }]}>Period</Text>
          <Text style={styles.tblCell}>All</Text>
          <Text style={styles.tblCell}>Day ☀</Text>
          <Text style={styles.tblCell}>Night ☾</Text>
        </View>
        {periods(uptoStr, uptoStr).map(([l, from, to]) => {
          const r = range(S, from, to);
          return (
            <View key={l} style={styles.tblRow}>
              <Text style={[styles.tblVal, { flex: 1, textAlign: "left" }]}>{l}</Text>
              <Text style={[styles.tblVal, { color: COLORS.gold }]}>
                {r.total ? `${r.y}/${r.total} · ${r.pct}%` : "–"}
              </Text>
              <Text style={styles.tblVal}>{partScore(from, to, "Day")}</Text>
              <Text style={styles.tblVal}>{partScore(from, to, "Night")}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Done and missed</Text>
        <View style={styles.donutWrap}>
          <Svg width={120} height={120} viewBox="0 0 130 130">
            <Circle
              cx={65}
              cy={65}
              r={46}
              fill="none"
              stroke="rgba(217, 189, 134, 0.1)"
              strokeWidth={16}
            />
            {arcs}
          </Svg>
          <View style={{ gap: 6 }}>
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
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Month by month (%)</Text>
        <BarChart
          items={MON.map((m, i) => {
            const s = `2027-${pad(i + 1)}-01`;
            const e = iso(new Date(2027, i + 1, 0, 12));
            const r = s > end ? null : range(S, s, e < end ? e : end);
            return [m.slice(0, 3), r && r.total ? r.pct : null];
          })}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your best weekdays (%)</Text>
        <BarChart
          items={wk.map((w, i) => [
            WD[i].slice(0, 3),
            w[1] ? Math.round((w[0] * 100) / w[1]) : null,
          ])}
        />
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
  heroOuter: {
    marginTop: 14,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.bg,
    ...LUXURY_SHADOW,
  },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.card2,
  },
  eyebrow: {
    fontSize: 9.5,
    letterSpacing: 3.2,
    color: COLORS.goldLight,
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
    fontSize: 14.5,
    color: "#ced6cb",
  },
  streakBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.cardHighlight,
    ...LUXURY_SHADOW,
  },
  streakTrophy: {
    fontSize: 26,
  },
  streakTitle: {
    fontFamily: SERIF,
    fontSize: 20,
    color: COLORS.goldLight,
  },
  kpis: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  kpiCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderTopColor: COLORS.lineBright,
    borderRadius: 8,
    paddingVertical: 13,
    alignItems: "center",
    backgroundColor: COLORS.card,
    ...LUXURY_SHADOW,
  },
  kpiVal: {
    fontFamily: SERIF,
    fontSize: 24,
    color: COLORS.goldLight,
  },
  kpiLbl: {
    fontSize: 9,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: COLORS.mute,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 8,
    padding: 16,
    marginTop: 12,
    ...LUXURY_SHADOW,
  },
  cardTitle: {
    fontFamily: SERIF,
    fontSize: 21,
    color: COLORS.ivory,
    marginTop: 4,
    marginBottom: 10,
  },
  tblHead: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    paddingBottom: 6,
  },
  tblCell: {
    flex: 1.2,
    textAlign: "right",
    color: COLORS.mute,
    fontSize: 11.5,
  },
  tblRow: {
    flexDirection: "row",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(217, 189, 134, 0.08)",
  },
  tblVal: {
    flex: 1.2,
    textAlign: "right",
    color: COLORS.ivory,
    fontSize: 11.5,
  },
  donutWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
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
