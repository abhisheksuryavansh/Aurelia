import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  FIRST,
  LAST,
  STARTERS,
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
} from "../aureliaLogic";
import { COLORS, SERIF } from "../theme";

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

  const list = S.tasks
    .filter((t) => sched(t, sel))
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

  return (
    <View>
      <View style={styles.hero}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>
            {hello}
            {S.name ? `, ${S.name}` : ""}
          </Text>
          <Text style={styles.heroTitle}>{title}</Text>
          <Text style={styles.quote}>“{thought(sel)}”</Text>
        </View>
        <View style={styles.ringBox}>
          <Text style={styles.ringPct}>{s.pct}%</Text>
          <Text style={styles.ringLabel}>COMPLETE</Text>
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

      <View style={styles.strip}>
        <TouchableOpacity
          style={styles.arrow}
          onPress={() => setSel(clamp(add(sel, -1)))}
        >
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>
        <View style={{ alignItems: "center" }}>
          <Text style={styles.stripTitle}>{nice(sel)}</Text>
          <Text style={styles.mute}>{sel}</Text>
        </View>
        <TouchableOpacity
          style={styles.arrow}
          onPress={() => setSel(clamp(add(sel, 1)))}
        >
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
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
    textTransform: "uppercase",
    color: COLORS.gold,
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
    fontSize: 8,
    letterSpacing: 2,
    color: COLORS.mute,
  },
  note: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.gold,
    backgroundColor: COLORS.card,
  },
  noteText: {
    color: COLORS.ivory,
    fontSize: 13.5,
  },
  link: {
    color: COLORS.gold,
    textDecorationLine: "underline",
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
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: COLORS.mute,
  },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 4,
  },
  stripTitle: {
    fontFamily: SERIF,
    fontSize: 22,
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
    lineHeight: 24,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    padding: 16,
    marginTop: 10,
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
    fontSize: 13,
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
    borderColor: COLORS.line,
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillText: {
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
  },
  taskDone: {
    borderColor: COLORS.gold2,
    backgroundColor: "#202b1e",
  },
  taskMiss: {
    borderColor: "rgba(164, 82, 92, 0.5)",
  },
  seal: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.gold2,
    alignItems: "center",
    justifyContent: "center",
  },
  sealText: {
    fontFamily: SERIF,
    fontSize: 18,
    color: COLORS.gold,
  },
  taskName: {
    fontFamily: SERIF,
    fontSize: 19,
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
    alignItems: "center",
    justifyContent: "center",
  },
  mkYes: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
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
