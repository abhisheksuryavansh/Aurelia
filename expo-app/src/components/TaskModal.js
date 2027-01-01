import React, { useMemo, useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CATS, FIRST, LAST, WD, pad, partOf, uid } from "../aureliaLogic";
import { COLORS, SERIF, useTheme } from "../theme";

export default function TaskModal({
  visible,
  task,
  selectedDate,
  onSave,
  onDelete,
  onClose,
}) {
  const { colors: COLORS } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const [name, setName] = useState("");
  const [cat, setCat] = useState(CATS[0]);
  const [repeat, setRepeat] = useState("daily");
  const [days, setDays] = useState([1, 2, 3, 4, 5]);
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [ampm, setAmpm] = useState("AM");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (visible) {
      setName(task ? task.name : "");
      setCat(task ? task.cat : CATS[0]);
      setRepeat(task ? task.repeat : "daily");
      setDays(task ? task.days : [1, 2, 3, 4, 5]);
      if (task?.time) {
        const [h, m] = task.time.split(":").map(Number);
        setHour(String(h % 12 || 12));
        setMinute(pad(m));
        setAmpm(h >= 12 ? "PM" : "AM");
      } else {
        setHour("");
        setMinute("");
        setAmpm("AM");
      }
      setErr("");
    }
  }, [visible, task]);

  const toggleDay = (idx) => {
    setDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort(),
    );
  };

  const handleSave = () => {
    if (!name.trim()) return setErr("Please enter a task name.");
    if (repeat === "days" && !days.length) {
      return setErr("Choose at least one weekday.");
    }
    let timeVal = "";
    if (hour || minute) {
      const hNum = parseInt(hour, 10);
      const mNum = minute === "" ? 0 : parseInt(minute, 10);
      if (!hNum || hNum < 1 || hNum > 12 || isNaN(mNum) || mNum < 0 || mNum > 59) {
        return setErr("Enter a valid reminder time (Hour 1–12, Minute 00–59).");
      }
      const h24 = (hNum % 12) + (ampm === "PM" ? 12 : 0);
      timeVal = `${pad(h24)}:${pad(mNum)}`;
    }
    const start = task ? task.start : selectedDate || FIRST;
    onSave({
      id: task ? task.id : uid(),
      name: name.trim().slice(0, 80),
      cat,
      start,
      end: task && task.end >= start ? task.end : LAST,
      repeat,
      days: [...days].sort(),
      time: timeVal,
      part: timeVal ? partOf(timeVal) : task?.part || "Day",
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.veil}>
        <View style={styles.sheet}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.eyebrow}>{task ? "CHANGE" : "ADD"}</Text>
            <Text style={styles.title}>{task ? "Edit task" : "New task"}</Text>

            <Text style={styles.label}>TASK</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              maxLength={80}
              placeholder="e.g. Twenty minutes of yoga"
              placeholderTextColor={COLORS.mute}
            />

            <Text style={styles.label}>CATEGORY</Text>
            <View style={styles.chips}>
              {CATS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, cat === c && styles.chipOn]}
                  onPress={() => setCat(c)}
                >
                  <Text style={[styles.chipText, cat === c && styles.chipTextOn]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>REPEAT</Text>
            <View style={styles.chips}>
              {[
                ["daily", "Every day"],
                ["once", "One time"],
                ["days", "Weekdays"],
              ].map(([k, l]) => (
                <TouchableOpacity
                  key={k}
                  style={[styles.chip, repeat === k && styles.chipOn]}
                  onPress={() => setRepeat(k)}
                >
                  <Text style={[styles.chipText, repeat === k && styles.chipTextOn]}>
                    {l}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {repeat === "days" ? (
              <View style={[styles.chips, { marginTop: 10 }]}>
                {WD.map((w, i) => (
                  <TouchableOpacity
                    key={w}
                    style={[styles.chip, days.includes(i) && styles.chipOn]}
                    onPress={() => toggleDay(i)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        days.includes(i) && styles.chipTextOn,
                      ]}
                    >
                      {w.slice(0, 3)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            <Text style={styles.label}>REMIND ME AT (OPTIONAL)</Text>
            <View style={styles.timeRow}>
              <TextInput
                style={[styles.input, styles.timeInput]}
                value={hour}
                onChangeText={(v) => setHour(v.replace(/\D/g, "").slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="HH"
                placeholderTextColor={COLORS.mute}
              />
              <Text style={styles.colon}>:</Text>
              <TextInput
                style={[styles.input, styles.timeInput]}
                value={minute}
                onChangeText={(v) => setMinute(v.replace(/\D/g, "").slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="MM"
                placeholderTextColor={COLORS.mute}
              />
              {["AM", "PM"].map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.chip, ampm === p && styles.chipOn]}
                  onPress={() => setAmpm(p)}
                >
                  <Text style={[styles.chipText, ampm === p && styles.chipTextOn]}>
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
              {hour || minute ? (
                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={() => {
                    setHour("");
                    setMinute("");
                  }}
                >
                  <Text style={styles.clearTxt}>Clear</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {err ? <Text style={styles.err}>{err}</Text> : null}

            <TouchableOpacity style={styles.cta} onPress={handleSave}>
              <Text style={styles.ctaText}>SAVE TASK</Text>
            </TouchableOpacity>

            <View style={styles.acts}>
              <TouchableOpacity style={styles.pill} onPress={onClose}>
                <Text style={styles.pillText}>CANCEL</Text>
              </TouchableOpacity>
              {task ? (
                <TouchableOpacity
                  style={[styles.pill, { borderColor: COLORS.no }]}
                  onPress={() => {
                    onDelete(task.id);
                    onClose();
                  }}
                >
                  <Text style={[styles.pillText, { color: COLORS.err }]}>DELETE</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  veil: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.68)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 22,
    maxHeight: "90%",
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: COLORS.gold,
  },
  title: {
    fontFamily: SERIF,
    fontSize: 28,
    color: COLORS.ivory,
    marginTop: 4,
  },
  label: {
    marginTop: 14,
    marginBottom: 6,
    fontSize: 10.5,
    letterSpacing: 2.2,
    color: COLORS.mute,
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: COLORS.ivory,
    fontSize: 15,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 30,
    paddingHorizontal: 13,
    paddingVertical: 6,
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
    fontWeight: "500",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  timeInput: {
    width: 58,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  colon: {
    color: COLORS.gold,
    fontSize: 18,
    fontWeight: "600",
  },
  clearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  clearTxt: {
    color: COLORS.mute,
    fontSize: 12,
    textDecorationLine: "underline",
  },
  err: {
    color: COLORS.err,
    fontSize: 13,
    marginTop: 10,
  },
  cta: {
    backgroundColor: COLORS.gold,
    borderRadius: 4,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 16,
  },
  ctaText: {
    color: COLORS.darkText,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2.6,
  },
  acts: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 40,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  pillText: {
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 1.8,
  },
});
