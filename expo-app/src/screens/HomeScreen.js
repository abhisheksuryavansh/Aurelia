import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  MON,
  STARTERS,
  WD,
  add,
  clamp,
  day,
  mark,
  nice,
  periods,
  range,
  rep,
  sched,
  score,
  thought,
  weekStart,
} from "../aureliaLogic";
import { COLORS, GOLD_GLOW, LUXURY_SHADOW, SERIF } from "../theme";
import { MountainBackdrop } from "../components/AureliaEmblem";
import ProgressRing from "../components/ProgressRing";

export default function HomeScreen({
  S,
  sel,
  setSel,
  todayStr,
  uptoStr,
  demo,
  onExitDemo,
  onToggleMark,
  onAddTask,
  onEditTask,
  onAddStarter,
  onChangeNote,
}) {
  const [partFilter, setPartFilter] = useState("All");
  const s = score(S, sel);
  const future = sel > todayStr;
  const h0 = new Date().getHours();
  const hello = h0 < 12 ? "Good morning" : h0 < 17 ? "Good afternoon" : "Good evening";
  const title = !s.total
    ? "Plan your day"
    : s.y === s.total
      ? "Perfect day!"
      : s.y
        ? `${s.total - s.y} to go. You have this`
        : "Let’s start your day";

  const ws = weekStart(sel);
  const weekDays = Array.from({ length: 7 }, (_, i) => clamp(add(ws, i)));

  const list = S.tasks
    .filter((t) => sched(t, sel) && (partFilter === "All" || t.part === partFilter))
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

  return (
    <View>
      <View style={styles.heroOuter}>
        <View style={styles.hero}>
          <View style={styles.heroBg} pointerEvents="none">
            <MountainBackdrop width={380} height={180} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>
              {hello}
              {S.name ? `, ${S.name}` : ""}
            </Text>
            <Text style={styles.heroTitle}>{title}</Text>
            <Text style={styles.quote}>“{thought(sel)}”</Text>
            <Text style={styles.habitCount}>
              {s.y} / {s.total} Habits Completed
            </Text>
          </View>
          <ProgressRing done={s.y} total={s.total} label="COMPLETE" size={114} />
        </View>
      </View>

      {demo ? (
        <View style={styles.note}>
          <Text style={styles.noteText}>
            Viewing preview mode (18 Mar 2027). Nothing here is saved.{" "}
            <Text style={styles.link} onPress={onExitDemo}>
              Exit preview
            </Text>
          </Text>
        </View>
      ) : null}

      <View style={styles.kpis}>
        {periods(sel, uptoStr).map(([l, a, b]) => {
          const r = range(S, a, b);
          return (
            <View key={l} style={styles.kpiCard}>
              <Text style={styles.kpiVal}>{r.total ? `${r.pct}%` : "–"}</Text>
              <Text style={styles.kpiLbl}>{l}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.weekCard}>
        <View style={styles.strip}>
          <TouchableOpacity
            style={styles.arrow}
            onPress={() => setSel(clamp(add(sel, -1)))}
          >
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.stripTitle}>{nice(sel)}</Text>
            <Text style={styles.mute}>
              {MON[day(sel).getMonth()]} 2027
            </Text>
          </View>
          <TouchableOpacity
            style={styles.arrow}
            onPress={() => setSel(clamp(add(sel, 1)))}
          >
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.weekStrip}>
          {weekDays.map((d) => {
            const dt = day(d);
            const active = d === sel;
            return (
              <TouchableOpacity
                key={d}
                style={[styles.dayPill, active && styles.dayPillOn]}
                onPress={() => setSel(d)}
              >
                <Text style={[styles.dayWd, active && styles.dayTextOn]}>
                  {WD[dt.getDay()].slice(0, 3)}
                </Text>
                <Text style={[styles.dayNum, active && styles.dayTextOn]}>
                  {dt.getDate()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.partRow}>
          {["All", "Day", "Night"].map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.partChip, partFilter === p && styles.partChipOn]}
              onPress={() => setPartFilter(p)}
            >
              <Text
                style={[
                  styles.partChipTxt,
                  partFilter === p && styles.partChipTxtOn,
                ]}
              >
                {p === "Day" ? "Day ☀" : p === "Night" ? "Night ☾" : "All Habits"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!list.length ? (
        <View style={[styles.card, { alignItems: "center" }]}>
          <Text style={styles.cardTitle}>No tasks yet</Text>
          <Text style={styles.mute}>Add your own, or pick one of these.</Text>
          <View style={styles.starters}>
            {STARTERS.map(([n], i) =>
              S.tasks.some((t) => t.name === n) ? null : (
                <TouchableOpacity
                  key={n}
                  style={styles.pill}
                  onPress={() => onAddStarter(i)}
                >
                  <Text style={styles.pillText}>+ {n}</Text>
                </TouchableOpacity>
              ),
            )}
          </View>
        </View>
      ) : (
        list.map((t) => {
          const m = mark(S, sel, t);
          return (
            <View
              key={t.id}
              style={[
                styles.card,
                styles.taskRow,
                m === 1 && styles.taskDone,
                m === -1 && styles.taskMiss,
              ]}
            >
              <View style={styles.seal}>
                <Text style={styles.sealText}>{t.cat[0]}</Text>
              </View>
              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => onEditTask(t)}
              >
                <Text style={[styles.taskName, m === 1 && { color: COLORS.gold }]}>
                  {t.name}
                </Text>
                <Text style={styles.taskSub}>
                  {t.part} · {t.cat} · {rep(t)} · Edit
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={future}
                style={[styles.mk, m === 1 && styles.mkYes, future && { opacity: 0.3 }]}
                onPress={() => onToggleMark(sel, t.id, m === 1 ? 0 : 1)}
              >
                <Text style={[styles.mkText, m === 1 && { color: COLORS.darkText }]}>
                  ✓
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={future}
                style={[styles.mk, m === -1 && styles.mkNo, future && { opacity: 0.3 }]}
                onPress={() => onToggleMark(sel, t.id, m === -1 ? 0 : -1)}
              >
                <Text style={styles.mkText}>✕</Text>
              </TouchableOpacity>
            </View>
          );
        })
      )}

      <TouchableOpacity style={styles.cta} onPress={onAddTask}>
        <Text style={styles.ctaText}>ADD A NEW TASK</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.eyebrow}>MY NOTE</Text>
        <Text style={styles.cardTitle}>Write about your day</Text>
        <TextInput
          style={styles.textarea}
          multiline
          maxLength={600}
          value={S.notes[sel] || ""}
          onChangeText={(val) => onChangeNote(sel, val)}
          placeholder="What went well today?"
          placeholderTextColor={COLORS.mute}
        />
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
    overflow: "hidden",
  },
  heroBg: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.92,
  },
  habitCount: {
    marginTop: 8,
    fontSize: 11.5,
    letterSpacing: 1.2,
    color: COLORS.goldLight,
  },
  weekCard: {
    marginTop: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    padding: 14,
    ...LUXURY_SHADOW,
  },
  weekStrip: {
    flexDirection: "row",
    gap: 6,
    marginTop: 12,
  },
  dayPill: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lineSoft,
    backgroundColor: COLORS.bg,
  },
  dayPillOn: {
    backgroundColor: COLORS.goldLight,
    borderColor: COLORS.goldBright,
    ...GOLD_GLOW,
  },
  dayWd: {
    fontSize: 10,
    color: COLORS.mute,
  },
  dayNum: {
    fontFamily: SERIF,
    fontSize: 15,
    color: COLORS.ivory,
    marginTop: 2,
  },
  dayTextOn: {
    color: COLORS.darkText,
    fontWeight: "700",
  },
  partRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  partChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.bg,
  },
  partChipOn: {
    borderColor: COLORS.goldBright,
    backgroundColor: COLORS.cardHighlight,
  },
  partChipTxt: {
    fontSize: 11.5,
    color: COLORS.mute,
  },
  partChipTxtOn: {
    color: COLORS.goldLight,
    fontWeight: "600",
  },
  eyebrow: {
    fontSize: 9.5,
    letterSpacing: 3.2,
    textTransform: "uppercase",
    color: COLORS.goldLight,
  },
  heroTitle: {
    fontFamily: SERIF,
    fontSize: 28,
    color: COLORS.ivory,
    marginVertical: 6,
  },
  quote: {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontSize: 14.5,
    color: "#ced6cb",
    lineHeight: 20,
  },
  note: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.goldLight,
    backgroundColor: COLORS.card,
    borderRadius: 6,
  },
  noteText: {
    color: COLORS.ivory,
    fontSize: 13.5,
  },
  link: {
    color: COLORS.goldLight,
    textDecorationLine: "underline",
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
    letterSpacing: 2,
    textTransform: "uppercase",
    color: COLORS.mute,
    marginTop: 2,
  },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stripTitle: {
    fontFamily: SERIF,
    fontSize: 23,
    color: COLORS.ivory,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    color: COLORS.goldLight,
    fontSize: 22,
    lineHeight: 24,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 8,
    padding: 16,
    marginTop: 10,
    ...LUXURY_SHADOW,
  },
  cardTitle: {
    fontFamily: SERIF,
    fontSize: 21,
    color: COLORS.ivory,
    marginTop: 4,
    marginBottom: 8,
  },
  mute: {
    color: COLORS.mute,
    fontSize: 12.5,
  },
  starters: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: COLORS.card2,
  },
  pillText: {
    color: COLORS.goldLight,
    fontSize: 11,
    letterSpacing: 1.3,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
  },
  taskDone: {
    borderColor: COLORS.lineBright,
    backgroundColor: "#142318",
  },
  taskMiss: {
    borderColor: "rgba(164, 82, 92, 0.55)",
  },
  seal: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  sealText: {
    fontFamily: SERIF,
    fontSize: 18,
    color: COLORS.goldLight,
  },
  taskName: {
    fontFamily: SERIF,
    fontSize: 19.5,
    color: COLORS.ivory,
  },
  taskSub: {
    color: COLORS.mute,
    fontSize: 11.5,
    marginTop: 2,
  },
  mk: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "rgba(217, 189, 134, 0.35)",
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  mkYes: {
    backgroundColor: COLORS.goldLight,
    borderColor: COLORS.goldBright,
    ...GOLD_GLOW,
  },
  mkNo: {
    backgroundColor: COLORS.no,
    borderColor: COLORS.no,
  },
  mkText: {
    color: COLORS.ivory,
    fontSize: 16,
  },
  cta: {
    backgroundColor: COLORS.goldLight,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.goldBright,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 14,
    ...GOLD_GLOW,
  },
  ctaText: {
    color: COLORS.darkText,
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 3,
  },
  textarea: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    padding: 12,
    backgroundColor: COLORS.bg,
    color: COLORS.ivory,
    fontFamily: SERIF,
    fontSize: 17,
    textAlignVertical: "top",
  },
});
