import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  Image,
  ImageBackground,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pedometer } from "expo-sensors";
import * as Updates from "expo-updates";
import { StatusBar } from "expo-status-bar";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { apiFetch, saveToken } from "./src/api";
import { syncTaskReminders } from "./src/reminders";
import {
  LAST,
  STARTERS,
  blank,
  buildDemoData,
  clamp,
  cleanData,
  day,
  iso,
  nice,
  thought,
  uid,
} from "./src/aureliaLogic";
import MonogramAvatar from "./src/components/MonogramAvatar";
import ProfileModal from "./src/components/ProfileModal";
import TaskModal from "./src/components/TaskModal";
import AiCoach from "./src/components/AiCoach";
import AuthScreen from "./src/screens/AuthScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ReportScreen from "./src/screens/ReportScreen";
import TasksScreen from "./src/screens/TasksScreen";
import TimerScreen from "./src/screens/TimerScreen";
import YearScreen from "./src/screens/YearScreen";
import { BRIGHT_COLORS, COLORS as DEFAULT_COLORS, DARK_COLORS, GOLD_GLOW, LUXURY_SHADOW, SERIF, ThemeContext, useTheme } from "./src/theme";

const TABS = [
  { key: "today", label: "Home" },
  { key: "journal", label: "Tasks" },
  { key: "year", label: "Year" },
  { key: "insights", label: "Report" },
  { key: "timer", label: "Timer" },
];

function NavIcon({ name, color }) {
  const props = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    fill: "none",
  };
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      {name === "today" ? (
        <>
          <Path d="M3 10.5 12 3l9 7.5" {...props} />
          <Path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" {...props} />
        </>
      ) : name === "journal" ? (
        <>
          <Path d="M9 6h11M9 12h11M9 18h11" {...props} />
          <Path d="m4 6 1.2 1.2L7 5.2M4 12l1.2 1.2L7 11.2M4 18l1.2 1.2L7 17.2" {...props} />
        </>
      ) : name === "year" ? (
        <>
          <Rect x="3" y="4" width="18" height="17" rx="2" {...props} />
          <Path d="M8 2v4M16 2v4M3 9h18M8 13h2M14 13h2M8 17h2M14 17h2" {...props} />
        </>
      ) : name === "insights" ? (
        <>
          <Path d="M4 20h16" {...props} />
          <Path d="M7 16v-5M12 16V7M17 16v-8" {...props} />
        </>
      ) : (
        <>
          <Circle cx="12" cy="13" r="8" {...props} />
          <Path d="M12 9v4l2.5 2.5M9 2h6M12 2v3" {...props} />
        </>
      )}
    </Svg>
  );
}

function AureliaMain() {
  const { mode: themeMode, colors: COLORS, toggleTheme } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [demo, setDemo] = useState(false);
  const [S, setS] = useState(blank);
  const [tab, setTab] = useState("today");
  const todayStr = demo ? "2027-03-18" : iso(new Date());
  const uptoStr = todayStr > LAST ? LAST : todayStr;
  const [sel, setSel] = useState(() => clamp(iso(new Date())));
  const [month, setMonth] = useState(() => day(clamp(iso(new Date()))).getMonth());

  const [profileOpen, setProfileOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [thoughtOpen, setThoughtOpen] = useState(false);
  const [shownOn, setShownOn] = useState("");
  const [aiTimerCmd, setAiTimerCmd] = useState(null);

  const [steps, setSteps] = useState(0);
  const [stepGoal, setStepGoal] = useState(10000);
  const [stepStatus, setStepStatus] = useState("Checking sensor...");
  const baseStepsRef = useRef(0);
  const lastWatchRef = useRef(0);
  const realDay = iso(new Date());
  const stepKey = `aurelia.steps.${realDay}`;

  useEffect(() => {
    let sub = null;
    let active = true;

    (async () => {
      try {
        const saved = await AsyncStorage.getItem(stepKey);
        const savedGoal = await AsyncStorage.getItem("aurelia.steps.goal");
        if (active && savedGoal) {
          const g = parseInt(savedGoal, 10);
          if (g > 0) setStepGoal(g);
        }
        const initial = saved ? parseInt(saved, 10) || 0 : 0;
        baseStepsRef.current = initial;
        if (active) setSteps(initial);

        const available = await Pedometer.isAvailableAsync();
        if (!available) {
          if (active) setStepStatus("Step sensor unavailable on this device");
          return;
        }

        const perm = await Pedometer.requestPermissionsAsync();
        if (!perm.granted) {
          if (active) setStepStatus("Motion permission needed to count steps");
          return;
        }

        if (Platform.OS === "ios") {
          try {
            const start = new Date();
            start.setHours(0, 0, 0, 0);
            const past = await Pedometer.getStepCountAsync(start, new Date());
            if (active && past && typeof past.steps === "number") {
              const best = Math.max(initial, past.steps);
              baseStepsRef.current = best;
              setSteps(best);
              AsyncStorage.setItem(stepKey, String(best)).catch(() => {});
            }
          } catch {}
        }

        if (active) setStepStatus("Counting steps continuously today");
        lastWatchRef.current = 0;
        sub = Pedometer.watchStepCount((res) => {
          const delta = Math.max(0, (res?.steps || 0) - lastWatchRef.current);
          lastWatchRef.current = res?.steps || 0;
          if (delta > 0) {
            baseStepsRef.current += delta;
            const total = baseStepsRef.current;
            setSteps(total);
            AsyncStorage.setItem(stepKey, String(total)).catch(() => {});
          }
        });
      } catch {
        if (active) setStepStatus("Step sensor unavailable");
      }
    })();

    return () => {
      active = false;
      if (sub) sub.remove();
    };
  }, [stepKey]);

  const sentRemindersRef = useRef(new Set());

  useEffect(() => {
    if (demo || !userEmail) return;
    syncTaskReminders(S.tasks);
  }, [S.tasks, demo, userEmail]);

  useEffect(() => {
    if (demo || !userEmail) return;
    const id = setInterval(() => {
      const now = new Date();
      const d = iso(now);
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const due = S.tasks.filter(
        (t) =>
          t.time &&
          t.time === hhmm &&
          !(S.marks[d] || {})[t.id] &&
          !sentRemindersRef.current.has(`${d}-${t.id}-${t.time}`),
      );
      if (due.length) {
        due.forEach((t) => sentRemindersRef.current.add(`${d}-${t.id}-${t.time}`));
        const msg =
          due.length === 1
            ? `${due[0].name} is due now. Complete it and mark it in Aurelia!`
            : `${due.length} tasks are due now: ${due.map((t) => t.name).join(", ")}`;
        Alert.alert("Aurelia Reminder", msg);
      }
    }, 20000);
    return () => clearInterval(id);
  }, [S.tasks, S.marks, demo, userEmail]);

  const saveTimer = useRef(null);

  const persistData = useCallback(
    (nextS) => {
      if (demo || !userEmail) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          await apiFetch("/api/data", {
            method: "PUT",
            body: JSON.stringify({ data: nextS }),
          });
        } catch {}
      }, 500);
    },
    [demo, userEmail],
  );

  const updateS = useCallback(
    (updater) => {
      setS((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        persistData(next);
        return next;
      });
    },
    [persistData],
  );

  const enterApp = useCallback((isDemoMode = false) => {
    const t = isDemoMode ? "2027-03-18" : iso(new Date());
    const clamped = clamp(t);
    setTab("today");
    setSel(clamped);
    setMonth(day(clamped).getMonth());
    const realToday = iso(new Date());
    if (shownOn !== realToday) {
      setShownOn(realToday);
      setThoughtOpen(true);
    }
  }, [shownOn]);

  useEffect(() => {
    (async () => {
      try {
        const { ok, data } = await apiFetch("/api/auth/session");
        if (ok && data?.user) {
          const parsed = cleanData(data.user.data) || blank();
          parsed.name = data.user.name || parsed.name;
          setUserEmail(data.user.email);
          setS(parsed);
          enterApp(false);
        }
      } catch {}
      setLoading(false);
    })();
  }, [enterApp]);

  const handleSignOut = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {}
    await saveToken("");
    setUserEmail("");
    setDemo(false);
    setS(blank());
    setShownOn("");
    setProfileOpen(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </SafeAreaView>
    );
  }

  if (!userEmail && !demo) {
    return (
      <SafeAreaView style={styles.safe}>
        <AuthScreen
          onAuthenticated={(email, data) => {
            setUserEmail(email);
            setDemo(false);
            setS(data);
            enterApp(false);
          }}
          onDemo={() => {
            setDemo(true);
            setS(buildDemoData());
            enterApp(true);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.whoBtn}
          onPress={() => setProfileOpen(true)}
        >
          <MonogramAvatar name={S.name} />
        </TouchableOpacity>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.logo}>AURELIA</Text>
          <Text style={styles.subLogo}>THE HABIT TRACKER</Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {tab === "today" ? (
          <HomeScreen
            S={S}
            sel={sel}
            setSel={setSel}
            todayStr={todayStr}
            uptoStr={uptoStr}
            demo={demo}
            onExitDemo={() => {
              setDemo(false);
              setS(blank());
            }}
            onToggleMark={(d, id, v) => {
              if (d !== todayStr) return;
              updateS((prev) => {
                const dayMarks = { ...(prev.marks[d] || {}) };
                if (v) dayMarks[id] = v;
                else delete dayMarks[id];
                return { ...prev, marks: { ...prev.marks, [d]: dayMarks } };
              });
            }}
            onAddTask={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
            onEditTask={(t) => {
              setEditingTask(t);
              setTaskModalOpen(true);
            }}
            onAddStarter={(i) => {
              const [name, cat] = STARTERS[i];
              updateS((prev) => ({
                ...prev,
                tasks: [
                  ...prev.tasks,
                  {
                    id: uid(),
                    name,
                    cat,
                    start: sel,
                    end: LAST,
                    repeat: "daily",
                    days: [],
                    time: "",
                    part: name.startsWith("Evening") ? "Night" : "Day",
                  },
                ],
              }));
            }}
            onChangeNote={(d, val) => {
              updateS((prev) => ({
                ...prev,
                notes: { ...prev.notes, [d]: val },
              }));
            }}
          />
        ) : null}

        {tab === "journal" ? (
          <TasksScreen
            S={S}
            month={month}
            setMonth={setMonth}
            todayStr={todayStr}
            uptoStr={uptoStr}
            onToggleMark={(d, id, v) => {
              if (d !== todayStr) return;
              updateS((prev) => {
                const dayMarks = { ...(prev.marks[d] || {}) };
                if (v) dayMarks[id] = v;
                else delete dayMarks[id];
                return { ...prev, marks: { ...prev.marks, [d]: dayMarks } };
              });
            }}
            onAddTask={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
          />
        ) : null}

        {tab === "year" ? (
          <YearScreen
            S={S}
            todayStr={todayStr}
            onSelectDate={(d) => {
              setSel(d);
              setTab("today");
            }}
          />
        ) : null}

        {tab === "insights" ? (
          <ReportScreen S={S} todayStr={todayStr} uptoStr={uptoStr} />
        ) : null}

        {tab === "timer" ? (
          <TimerScreen
            steps={steps}
            stepGoal={stepGoal}
            stepStatus={stepStatus}
            onChangeGoal={(g) => {
              setStepGoal(g);
              AsyncStorage.setItem("aurelia.steps.goal", String(g)).catch(() => {});
            }}
            onResetSteps={() => {
              baseStepsRef.current = 0;
              lastWatchRef.current = 0;
              setSteps(0);
              AsyncStorage.setItem(stepKey, "0").catch(() => {});
            }}
            aiTimerCmd={aiTimerCmd}
          />
        ) : null}
      </ScrollView>

      <View style={[styles.navWrap, { bottom: Math.max(14, insets.bottom + 8) }]}>
        <View style={styles.nav}>
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                accessibilityLabel={item.label}
                style={[styles.navBtn, active && styles.navBtnOn]}
                onPress={() => setTab(item.key)}
              >
                <NavIcon
                  name={item.key}
                  color={active ? COLORS.darkText : COLORS.mute}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ProfileModal
        visible={profileOpen}
        userEmail={userEmail}
        userName={S.name}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
        onSaveName={(newName) => {
          updateS((prev) => ({ ...prev, name: newName }));
        }}
        onSignOut={handleSignOut}
        onClose={() => setProfileOpen(false)}
      />

      <TaskModal
        visible={taskModalOpen}
        task={editingTask}
        selectedDate={sel}
        onSave={(savedTask) => {
          updateS((prev) => {
            const exists = prev.tasks.some((x) => x.id === savedTask.id);
            const tasks = exists
              ? prev.tasks.map((x) => (x.id === savedTask.id ? savedTask : x))
              : [...prev.tasks, savedTask];
            return { ...prev, tasks };
          });
        }}
        onDelete={(taskId) => {
          updateS((prev) => {
            const marks = { ...prev.marks };
            Object.keys(marks).forEach((d) => {
              if (marks[d] && marks[d][taskId] !== undefined) {
                const copy = { ...marks[d] };
                delete copy[taskId];
                marks[d] = copy;
              }
            });
            return {
              ...prev,
              tasks: prev.tasks.filter((x) => x.id !== taskId),
              marks,
            };
          });
        }}
        onClose={() => setTaskModalOpen(false)}
      />

      <Modal visible={thoughtOpen} transparent animationType="fade">
        <View style={styles.splash}>
          <ImageBackground
            source={require("./assets/hero-bg.jpg")}
            style={styles.splashBox}
            imageStyle={styles.splashImg}
          >
            <View style={styles.splashScrim} />
            <Text style={styles.eyebrow}>THOUGHT OF THE DAY</Text>
            <Text style={styles.splashQuote}>“{thought(iso(new Date()))}”</Text>
            <Text style={styles.mute}>{nice(iso(new Date()))}</Text>
            <TouchableOpacity
              style={styles.cta}
              onPress={() => setThoughtOpen(false)}
            >
              <Text style={styles.ctaText}>START MY DAY</Text>
            </TouchableOpacity>
          </ImageBackground>
        </View>
      </Modal>
      <AiCoach
        S={S}
        todayStr={todayStr}
        updateS={updateS}
        onControl={(a) => {
          if (a.type === "navigate" && a.tab) setTab(a.tab);
          else if (a.type === "start_timer" || a.type === "stop_timer") {
            setTab("timer");
            setAiTimerCmd({ ...a, id: Date.now() + Math.random() });
          } else if (a.type === "add_steps" && a.steps > 0) {
            setSteps((prev) => {
              const next = prev + a.steps;
              baseStepsRef.current = next;
              AsyncStorage.setItem(stepKey, String(next)).catch(() => {});
              return next;
            });
            setTab("timer");
          }
        }}
      />
    </SafeAreaView>
  );
}

export default function App() {
  const [mode, setMode] = useState("dark");
  const [updateReady, setUpdateReady] = useState(false);
  const [updating, setUpdating] = useState(false);

  const checkOtaUpdate = useCallback(() => {
    if (Platform.OS === "web" || __DEV__ || !Updates.isEnabled) return;
    Updates.checkForUpdateAsync()
      .then((res) => {
        if (res && res.isAvailable) setUpdateReady(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.getItem("aurelia.theme")
      .then((val) => {
        if (val === "bright" || val === "dark") setMode(val);
      })
      .catch(() => {});
    checkOtaUpdate();
    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") checkOtaUpdate();
    });
    return () => sub.remove();
  }, [checkOtaUpdate]);

  const applyOtaUpdate = async () => {
    if (updating) return;
    setUpdating(true);
    try {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch {
      setUpdating(false);
      setUpdateReady(false);
      Alert.alert("Update", "Could not download update right now. Please try again later.");
    }
  };

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === "bright" ? "dark" : "bright";
      AsyncStorage.setItem("aurelia.theme", next).catch(() => {});
      return next;
    });
  }, []);

  const setTheme = useCallback((nextMode) => {
    const next = nextMode === "bright" ? "bright" : "dark";
    AsyncStorage.setItem("aurelia.theme", next).catch(() => {});
    setMode(next);
  }, []);

  const colors = mode === "bright" ? BRIGHT_COLORS : DARK_COLORS;

  return (
    <ThemeContext.Provider value={{ mode, colors, toggleTheme, setTheme }}>
      <SafeAreaProvider>
        <StatusBar style={mode === "bright" ? "dark" : "light"} backgroundColor={colors.bg} />
        <AureliaMain />
        <Modal visible={updateReady} transparent animationType="fade" onRequestClose={() => !updating && setUpdateReady(false)}>
          <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.68)", justifyContent: "center", alignItems: "center", padding: 24 }}>
            <View style={{ width: "100%", maxWidth: 360, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.lineBright, padding: 24, alignItems: "center" }}>
              <Text style={{ fontSize: 10, letterSpacing: 2.8, color: colors.goldLight, fontWeight: "600" }}>NEW UPDATE</Text>
              <Text style={{ fontFamily: SERIF, fontSize: 26, color: colors.ivory, marginTop: 6, textAlign: "center" }}>Update Available</Text>
              <Text style={{ color: colors.mute, fontSize: 13.5, textAlign: "center", marginTop: 8, lineHeight: 20 }}>
                A new version of Aurelia is ready with the latest features and improvements.
              </Text>
              <TouchableOpacity
                style={{ width: "100%", backgroundColor: colors.gold, borderRadius: 6, paddingVertical: 13, alignItems: "center", marginTop: 20, opacity: updating ? 0.7 : 1 }}
                disabled={updating}
                onPress={applyOtaUpdate}
              >
                <Text style={{ color: colors.darkText, fontSize: 12, fontWeight: "700", letterSpacing: 2 }}>
                  {updating ? "UPDATING..." : "UPDATE NOW"}
                </Text>
              </TouchableOpacity>
              {!updating ? (
                <TouchableOpacity
                  style={{ marginTop: 12, paddingVertical: 6, paddingHorizontal: 14 }}
                  onPress={() => setUpdateReady(false)}
                >
                  <Text style={{ color: colors.mute, fontSize: 12.5 }}>Later</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </Modal>
      </SafeAreaProvider>
    </ThemeContext.Provider>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    backgroundColor: COLORS.headerBg,
  },
  hdrLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  themeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    ...LUXURY_SHADOW,
  },
  themeBtnTxt: {
    color: COLORS.goldLight,
    fontSize: 16,
  },
  brandLockup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
  },
  logo: {
    fontFamily: SERIF,
    fontSize: 21,
    letterSpacing: 8.5,
    color: COLORS.goldLight,
  },
  subLogo: {
    fontSize: 8,
    letterSpacing: 4.2,
    color: COLORS.mute,
    marginTop: 2,
  },
  whoBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.card,
    borderRadius: 999,
    padding: 3,
    ...LUXURY_SHADOW,
  },
  whoText: {
    color: COLORS.goldLight,
    fontSize: 10.5,
    letterSpacing: 1.9,
    textTransform: "uppercase",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 108,
  },
  navWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 14,
    alignItems: "center",
    pointerEvents: "box-none",
  },
  nav: {
    flexDirection: "row",
    width: "90%",
    maxWidth: 400,
    backgroundColor: COLORS.navBg,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    borderRadius: 50,
    padding: 6,
    ...LUXURY_SHADOW,
  },
  navBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 40,
  },
  navBtnOn: {
    backgroundColor: COLORS.goldLight,
    ...GOLD_GLOW,
  },
  splash: {
    flex: 1,
    backgroundColor: COLORS.splashBg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  splashBox: {
    width: "100%",
    maxWidth: 400,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    padding: 30,
    alignItems: "center",
    overflow: "hidden",
    ...LUXURY_SHADOW,
  },
  splashImg: {
    borderRadius: 12,
    opacity: 1,
  },
  splashScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(12, 16, 6, 0.34)",
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: "#e3f76c",
  },
  splashQuote: {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontSize: 24,
    color: "#f8faef",
    textAlign: "center",
    marginVertical: 20,
    lineHeight: 32,
  },
  mute: {
    color: "rgba(248, 250, 239, 0.82)",
    fontSize: 13,
  },
  cta: {
    width: "100%",
    backgroundColor: COLORS.gold,
    borderRadius: 4,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 22,
  },
  ctaText: {
    color: COLORS.darkText,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2.6,
  },
});
