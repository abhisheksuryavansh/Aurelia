import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { apiFetch, saveToken } from "./src/api";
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
import AuthScreen from "./src/screens/AuthScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ReportScreen from "./src/screens/ReportScreen";
import TasksScreen from "./src/screens/TasksScreen";
import TimerScreen from "./src/screens/TimerScreen";
import YearScreen from "./src/screens/YearScreen";
import { COLORS, SERIF } from "./src/theme";

const TABS = [
  { key: "today", icon: "home-outline", label: "Home" },
  { key: "journal", icon: "checkbox-outline", label: "Tasks" },
  { key: "year", icon: "calendar-outline", label: "Year" },
  { key: "insights", icon: "bar-chart-outline", label: "Report" },
  { key: "timer", icon: "stopwatch-outline", label: "Timer" },
];

function AureliaMain() {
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
        <View>
          <Text style={styles.logo}>AURELIA</Text>
          <Text style={styles.subLogo}>THE HABIT TRACKER</Text>
        </View>
        <TouchableOpacity
          style={styles.whoBtn}
          onPress={() => {
            if (demo) {
              setDemo(false);
              setS(blank());
              return;
            }
            setProfileOpen(true);
          }}
        >
          <MonogramAvatar name={S.name} />
          <Text style={styles.whoText} numberOfLines={1}>
            {S.name || "Profile"}
          </Text>
        </TouchableOpacity>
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
              if (d > todayStr) return;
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
              if (d > todayStr) return;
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

        {tab === "timer" ? <TimerScreen /> : null}
      </ScrollView>

      <View style={styles.navWrap}>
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
                <Ionicons
                  name={item.icon}
                  size={20}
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
          <View style={styles.splashBox}>
            <Text style={styles.eyebrow}>THOUGHT OF THE DAY</Text>
            <Text style={styles.splashQuote}>“{thought(iso(new Date()))}”</Text>
            <Text style={styles.mute}>{nice(iso(new Date()))}</Text>
            <TouchableOpacity
              style={styles.cta}
              onPress={() => setThoughtOpen(false)}
            >
              <Text style={styles.ctaText}>START MY DAY</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={COLORS.bg} />
      <AureliaMain />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  logo: {
    fontFamily: SERIF,
    fontSize: 20,
    letterSpacing: 8,
    color: COLORS.gold,
  },
  subLogo: {
    fontSize: 8.5,
    letterSpacing: 4,
    color: COLORS.mute,
    marginTop: 2,
  },
  whoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 40,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 14,
    maxWidth: 170,
  },
  whoText: {
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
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
    width: "92%",
    maxWidth: 420,
    backgroundColor: "#08110ef2",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 50,
    padding: 6,
  },
  navBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 40,
  },
  navBtnOn: {
    backgroundColor: COLORS.gold,
  },
  splash: {
    flex: 1,
    backgroundColor: "rgba(8, 17, 14, 0.96)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  splashBox: {
    width: "100%",
    maxWidth: 400,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.card,
    padding: 30,
    alignItems: "center",
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: COLORS.gold,
  },
  splashQuote: {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontSize: 24,
    color: COLORS.ivory,
    textAlign: "center",
    marginVertical: 20,
    lineHeight: 32,
  },
  mute: {
    color: COLORS.mute,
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
