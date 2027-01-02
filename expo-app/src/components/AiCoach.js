import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { apiFetch } from "../api";
import { CATS, LAST, mark, uid } from "../aureliaLogic";
import { SERIF, useTheme } from "../theme";

const QUICK_PROMPTS = [
  "Add daily study at 7 AM",
  "Mark my first task done",
  "Tell me something interesting",
];

function RobotIcon({ color, size = 18 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2v3" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Circle cx={12} cy={2} r={1} fill={color} />
      <Rect x={4} y={6} width={16} height={12} rx={4} stroke={color} strokeWidth={1.9} />
      <Path d="M2 11h2M20 11h2" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Circle cx={9.5} cy={11.5} r={1.2} fill={color} />
      <Circle cx={14.5} cy={11.5} r={1.2} fill={color} />
      <Path d="M9 15h6" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

export default function AiCoach({ S, todayStr, updateS, onControl }) {
  const { colors: COLORS, setTheme } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState("Gemini");
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef(null);

  const win = Dimensions.get("window");
  const pan = useRef(
    new Animated.ValueXY({
      x: Math.max(12, win.width - 148),
      y: Math.max(80, win.height - 155),
    }),
  ).current;
  const posRef = useRef({
    x: Math.max(12, win.width - 148),
    y: Math.max(80, win.height - 155),
  });
  const movedRef = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        movedRef.current = false;
        pan.setOffset({ x: posRef.current.x, y: posRef.current.y });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, g) => {
        if (Math.abs(g.dx) > 5 || Math.abs(g.dy) > 5) movedRef.current = true;
        pan.setValue({ x: g.dx, y: g.dy });
      },
      onPanResponderRelease: (_, g) => {
        pan.flattenOffset();
        const w = Dimensions.get("window");
        const nx = Math.max(8, Math.min(w.width - 138, posRef.current.x + g.dx));
        const ny = Math.max(48, Math.min(w.height - 96, posRef.current.y + g.dy));
        posRef.current = { x: nx, y: ny };
        pan.setValue({ x: nx, y: ny });
        if (!movedRef.current) setOpen(true);
      },
    }),
  ).current;

  const findTask = (tasks, a) => {
    if (a.id) {
      const byId = tasks.find((t) => t.id === a.id);
      if (byId) return byId;
    }
    const q = String(a.name || "").trim().toLowerCase();
    if (!q) return null;
    return (
      tasks.find((t) => t.name.toLowerCase() === q) ||
      tasks.find((t) => t.name.toLowerCase().includes(q)) ||
      tasks.find((t) => q.includes(t.name.toLowerCase())) ||
      null
    );
  };

  const applyActions = (actions) => {
    const logs = [];
    if (!Array.isArray(actions) || !actions.length) return logs;

    updateS((prev) => {
      let nextTasks = [...prev.tasks];
      let nextMarks = { ...prev.marks };

      for (const a of actions) {
        if (a.type === "create_task" && a.name) {
          const start =
            a.start && a.start >= todayStr && a.start <= LAST ? a.start : todayStr;
          const end =
            a.end && a.end >= start && a.end <= LAST ? a.end : LAST;
          const t = {
            id: uid(),
            name: String(a.name).slice(0, 80),
            cat: CATS.includes(a.cat) ? a.cat : "Wellness",
            start,
            end,
            repeat: ["once", "daily", "days"].includes(a.repeat) ? a.repeat : "daily",
            days: Array.isArray(a.days) ? a.days : [],
            time: /^([01]\d|2[0-3]):[0-5]\d$/.test(a.time || "") ? a.time : "",
            part: a.part === "Night" ? "Night" : "Day",
          };
          nextTasks.push(t);
          logs.push(`✓ Saved: ${t.name}`);
        } else if (a.type === "delete_task") {
          const t = findTask(nextTasks, a);
          if (t) {
            nextTasks = nextTasks.filter((x) => x.id !== t.id);
            const cleaned = {};
            for (const [d, dayMap] of Object.entries(nextMarks)) {
              const copy = { ...dayMap };
              delete copy[t.id];
              cleaned[d] = copy;
            }
            nextMarks = cleaned;
            logs.push(`🗑 Deleted: ${t.name}`);
          }
        } else if (a.type === "complete_task" || a.type === "miss_task") {
          const t = findTask(nextTasks, a);
          if (t) {
            const val = a.type === "complete_task" ? 1 : -1;
            const dayMap = { ...(nextMarks[todayStr] || {}), [t.id]: val };
            nextMarks = { ...nextMarks, [todayStr]: dayMap };
            logs.push(
              `${val === 1 ? "✓ Completed" : "✕ Missed"}: ${t.name}`,
            );
          }
        } else if (a.type === "set_note" && typeof a.note === "string") {
          const nextNotes = { ...(prev.notes || {}), [todayStr]: a.note.slice(0, 600) };
          prev = { ...prev, notes: nextNotes };
          logs.push("✓ Note updated");
        }
      }

      return { ...prev, tasks: nextTasks, marks: nextMarks };
    });

    for (const a of actions) {
      if (a.type === "set_theme") {
        const th = a.theme === "dark" ? "dark" : "bright";
        setTheme(th);
        logs.push(`Theme: ${th === "dark" ? "Dark" : "Light"}`);
      } else if (a.type === "start_timer" || a.type === "stop_timer" || a.type === "add_steps" || a.type === "navigate") {
        if (onControl) onControl(a);
        if (a.type === "start_timer") logs.push("⏱ Timer started");
        else if (a.type === "stop_timer") logs.push("⏱ Timer paused");
        else if (a.type === "add_steps") logs.push(`+${a.steps} steps`);
        else if (a.type === "navigate") logs.push(`Opened ${a.tab}`);
      }
    }

    return logs;
  };

  const send = async (rawText) => {
    const text = (rawText !== undefined ? rawText : input).trim();
    if (!text || busy) return;
    if (rawText === undefined) setInput("");

    const nextHist = [...messages, { role: "user", content: text }];
    setMessages(nextHist);
    setBusy(true);

    try {
      const tasksPayload = S.tasks.map((t) => ({
        id: t.id,
        name: t.name,
        cat: t.cat,
        repeat: t.repeat,
        time: t.time,
        part: t.part,
        doneToday: mark(S, todayStr, t),
      }));

      const { ok, data } = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          today: todayStr,
          userName: S.name || "",
          tasks: tasksPayload,
          history: nextHist.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!ok) {
        throw new Error(data?.error || "AI Coach could not respond.");
      }

      if (data.provider) setProvider(data.provider);
      const logs = applyActions(data.actions);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Done!", logs },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err?.message || "Could not reach AI Coach.",
          logs: [],
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Animated.View
        style={[styles.fab, { transform: [{ translateX: pan.x }, { translateY: pan.y }] }]}
        {...panResponder.panHandlers}
      >
        <View style={styles.fabInner}>
          <RobotIcon color={COLORS.darkText} size={17} />
          <Text style={styles.fabTxt}>AI COACH</Text>
        </View>
      </Animated.View>

      <Modal visible={open} animationType="slide" transparent={false} onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.veil}>
          <KeyboardAvoidingView
            style={styles.sheet}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View style={styles.head}>
              <View style={styles.headLeft}>
                <TouchableOpacity
                  onPress={() => setOpen(false)}
                  style={styles.backBtn}
                  accessibilityLabel="Back"
                >
                  <Text style={styles.backTxt}>‹</Text>
                </TouchableOpacity>
                <View style={styles.botAvatar}>
                  <RobotIcon color={COLORS.darkText} size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.eyebrow} numberOfLines={1}>AURELIA</Text>
                  <Text style={styles.title} numberOfLines={1}>AI Coach</Text>
                </View>
              </View>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.msgs}
              contentContainerStyle={!messages.length ? styles.emptyContainer : { gap: 10, paddingVertical: 8 }}
              onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
              {!messages.length ? (
                <View style={styles.emptyWrap}>
                  <View style={[styles.msg, styles.botMsg, { alignSelf: "center" }]}>
                    <Text style={[styles.botTxt, { textAlign: "center" }]}>
                      Welcome{S.name ? `, ${S.name}` : ""}! How can I help you today?
                    </Text>
                  </View>
                  <View style={styles.centerChips}>
                    {QUICK_PROMPTS.map((q) => (
                      <TouchableOpacity key={q} style={styles.chip} onPress={() => send(q)}>
                        <Text style={styles.chipTxt}>{q}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ) : (
                messages.map((m, idx) => (
                  <View
                    key={idx}
                    style={[styles.msg, m.role === "user" ? styles.userMsg : styles.botMsg]}
                  >
                    <Text style={m.role === "user" ? styles.userTxt : styles.botTxt}>
                      {m.content}
                    </Text>
                    {m.logs && m.logs.length ? (
                      <View style={styles.logs}>
                        {m.logs.map((l, i) => (
                          <View key={i} style={styles.logPill}>
                            <Text style={styles.logTxt}>{l}</Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                ))
              )}
              {busy ? (
                <View style={[styles.msg, styles.botMsg, { flexDirection: "row", gap: 8, alignItems: "center" }]}>
                  <ActivityIndicator size="small" color={COLORS.gold} />
                  <Text style={styles.botTxt}>Thinking...</Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder="Type your message or task instruction..."
                placeholderTextColor={COLORS.mute}
                maxLength={1000}
                editable={!busy}
                onSubmitEditing={() => send()}
              />
              <TouchableOpacity
                style={[styles.sendBtn, busy && { opacity: 0.5 }]}
                disabled={busy}
                onPress={() => send()}
              >
                <Text style={styles.sendTxt}>SEND</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const createStyles = (COLORS) =>
  StyleSheet.create({
    fab: {
      position: "absolute",
      top: 0,
      left: 0,
      zIndex: 50,
      backgroundColor: COLORS.gold,
      paddingHorizontal: 15,
      paddingVertical: 11,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: COLORS.lineBright,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 10,
    },
    fabInner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    fabTxt: {
      color: COLORS.darkText,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 1.5,
    },
    veil: {
      flex: 1,
      backgroundColor: COLORS.bg,
    },
    sheet: {
      flex: 1,
      backgroundColor: COLORS.bg,
      padding: 16,
    },
    head: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.line,
    },
    headLeft: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginRight: 8,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: COLORS.lineBright,
      backgroundColor: COLORS.card2,
      alignItems: "center",
      justifyContent: "center",
    },
    backTxt: {
      color: COLORS.goldLight,
      fontSize: 22,
      lineHeight: 24,
      marginTop: -2,
    },
    botAvatar: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: COLORS.gold,
      alignItems: "center",
      justifyContent: "center",
    },
    eyebrow: {
      fontSize: 9.5,
      letterSpacing: 2.2,
      color: COLORS.goldLight,
      fontWeight: "600",
    },
    title: {
      fontFamily: SERIF,
      fontSize: 20,
      color: COLORS.ivory,
    },
    badge: {
      borderWidth: 1,
      borderColor: COLORS.lineBright,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
      backgroundColor: COLORS.bg,
    },
    badgeTxt: {
      color: COLORS.goldLight,
      fontSize: 10,
      letterSpacing: 1.4,
      textTransform: "uppercase",
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: COLORS.card2,
    },
    closeTxt: {
      color: COLORS.ivory,
      fontSize: 20,
      lineHeight: 22,
    },
    chips: {
      flexDirection: "row",
      gap: 8,
    },
    emptyContainer: {
      flexGrow: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 16,
    },
    emptyWrap: {
      width: "100%",
      alignItems: "center",
      gap: 16,
    },
    centerChips: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 8,
    },
    chip: {
      borderWidth: 1,
      borderColor: COLORS.line,
      backgroundColor: COLORS.card2,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    chipTxt: {
      color: COLORS.ivory,
      fontSize: 12,
    },
    msgs: {
      flex: 1,
      marginVertical: 8,
    },
    msg: {
      maxWidth: "88%",
      paddingHorizontal: 13,
      paddingVertical: 10,
      borderRadius: 12,
    },
    userMsg: {
      alignSelf: "flex-end",
      backgroundColor: COLORS.gold,
      borderBottomRightRadius: 4,
    },
    botMsg: {
      alignSelf: "flex-start",
      backgroundColor: COLORS.card2,
      borderWidth: 1,
      borderColor: COLORS.line,
      borderBottomLeftRadius: 4,
    },
    userTxt: {
      color: COLORS.darkText,
      fontSize: 13.5,
      fontWeight: "500",
    },
    botTxt: {
      color: COLORS.ivory,
      fontSize: 13.5,
      lineHeight: 19,
    },
    logs: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 6,
    },
    logPill: {
      backgroundColor: COLORS.cardHighlight,
      borderWidth: 1,
      borderColor: COLORS.lineBright,
      borderRadius: 999,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    logTxt: {
      color: COLORS.goldLight,
      fontSize: 11,
    },
    inputRow: {
      flexDirection: "row",
      gap: 8,
      alignItems: "center",
      marginTop: 6,
    },
    input: {
      flex: 1,
      borderWidth: 1,
      borderColor: COLORS.lineBright,
      backgroundColor: COLORS.bg,
      color: COLORS.ivory,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
    },
    sendBtn: {
      backgroundColor: COLORS.gold,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    sendTxt: {
      color: COLORS.darkText,
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 1.4,
    },
  });
