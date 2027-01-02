import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { apiFetch } from "../api";
import { SERIF, useTheme } from "../theme";
import MonogramAvatar from "./MonogramAvatar";

function MenuIcon({ name, color, size = 18 }) {
  const p = { stroke: color, strokeWidth: 1.85, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "share" ? (
        <>
          <Circle cx={18} cy={5} r={3} {...p} />
          <Circle cx={6} cy={12} r={3} {...p} />
          <Circle cx={18} cy={19} r={3} {...p} />
          <Path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" {...p} />
        </>
      ) : name === "support" ? (
        <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" {...p} />
      ) : name === "out" ? (
        <>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...p} />
          <Path d="m16 17 5-5-5-5" {...p} />
          <Path d="M21 12H9" {...p} />
        </>
      ) : name === "moon" ? (
        <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" {...p} />
      ) : name === "sun" ? (
        <>
          <Circle cx={12} cy={12} r={4} {...p} />
          <Path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" {...p} />
        </>
      ) : (
        <Path d="M18 6 6 18M6 6l12 12" {...p} />
      )}
    </Svg>
  );
}

export default function ProfileModal({
  visible,
  userEmail,
  userName,
  themeMode = "dark",
  onToggleTheme,
  onSaveName,
  onSignOut,
  onClose,
}) {
  const { colors: COLORS } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const [name, setName] = useState(userName || "");
  const [mode, setMode] = useState("profile"); // profile | support
  const [supName, setSupName] = useState(userName || "");
  const [supEmail, setSupEmail] = useState(userEmail || "");
  const [supInput, setSupInput] = useState("");
  const [supMsgs, setSupMsgs] = useState([]);
  const [err, setErr] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(userName || "");
      setSupName(userName || "");
      setSupEmail(userEmail || "");
      setMode("profile");
      setErr("");
      setOkMsg("");
    }
  }, [visible, userName, userEmail]);

  const handleShare = async () => {
    setErr("");
    setOkMsg("");
    try {
      const res = await Share.share({
        title: "Aurelia — The Habit Tracker",
        message:
          "Track your daily rituals, habits, and 2027 goals with Aurelia — The Habit Tracker: https://aurelia-the-habit-tracer.onrender.com",
        url: "https://aurelia-the-habit-tracer.onrender.com",
      });
      if (res.action === Share.sharedAction) {
        setOkMsg("Thanks for sharing Aurelia!");
      }
    } catch {
      setErr("Could not open share sheet.");
    }
  };

  const handleSupportChat = async (rawText) => {
    const txt = (rawText !== undefined ? rawText : supInput).trim();
    if (!txt || busy) return;
    if (rawText === undefined) setSupInput("");
    setErr("");
    const next = [...supMsgs, { role: "user", content: txt }];
    setSupMsgs(next);
    setBusy(true);
    try {
      const { ok, data } = await apiFetch("/api/support/chat", {
        method: "POST",
        body: JSON.stringify({
          message: txt,
          history: next.slice(-8),
        }),
      });
      if (!ok) {
        setErr(data?.error || "Could not reach AI Support.");
        return;
      }
      setSupMsgs((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "How else can I assist you?" },
      ]);
    } catch {
      setErr("Could not reach Aurelia. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const isSupport = mode === "support";
  const SUP_PROBLEMS = [
    "Tasks not syncing",
    "Reminders issue",
    "App update / crash",
    "Edit or delete habit",
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent={!isSupport} onRequestClose={onClose}>
      <View style={isSupport ? { flex: 1, backgroundColor: COLORS.bg } : styles.veil}>
        <View style={isSupport ? { flex: 1, backgroundColor: COLORS.bg, padding: 16, paddingTop: 28 } : styles.sheet}>
          {!isSupport ? (
          <ScrollView showsVerticalScrollIndicator={false}>
              <>
                <MonogramAvatar name={name || userName} big />
                <Text style={styles.label}>YOUR NAME</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  maxLength={30}
                  placeholder="Your name"
                  placeholderTextColor={COLORS.mute}
                />
                <Text style={styles.label}>EMAIL ADDRESS</Text>
                <Text style={styles.emailText}>{userEmail}</Text>

                {err ? <Text style={styles.err}>{err}</Text> : null}
                {okMsg ? <Text style={styles.ok}>{okMsg}</Text> : null}

                <TouchableOpacity
                  style={styles.cta}
                  onPress={() => {
                    onSaveName(name.trim());
                    onClose();
                  }}
                >
                  <Text style={styles.ctaText}>SAVE</Text>
                </TouchableOpacity>

                <View style={styles.themeSeg}>
                  <TouchableOpacity
                    style={[styles.themeSegBtn, themeMode === "dark" && styles.themeSegOn]}
                    onPress={() => themeMode !== "dark" && onToggleTheme()}
                  >
                    <View style={styles.themeSegInner}>
                      <MenuIcon name="moon" color={themeMode === "dark" ? COLORS.darkText : COLORS.mute} size={15} />
                      <Text style={[styles.themeSegTxt, themeMode === "dark" && styles.themeSegTxtOn]}>
                        Dark
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.themeSegBtn, themeMode === "bright" && styles.themeSegOn]}
                    onPress={() => themeMode !== "bright" && onToggleTheme()}
                  >
                    <View style={styles.themeSegInner}>
                      <MenuIcon name="sun" color={themeMode === "bright" ? COLORS.darkText : COLORS.mute} size={15} />
                      <Text style={[styles.themeSegTxt, themeMode === "bright" && styles.themeSegTxtOn]}>
                        Light
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={styles.menuList}>
                  <TouchableOpacity style={styles.menuItem} onPress={handleShare}>
                    <View style={styles.menuLeft}>
                      <MenuIcon name="share" color={COLORS.goldLight} />
                      <Text style={styles.menuText}>Share with friends</Text>
                    </View>
                    <Text style={styles.menuArrow}>›</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      setErr("");
                      setOkMsg("");
                      setMode("support");
                    }}
                  >
                    <View style={styles.menuLeft}>
                      <MenuIcon name="support" color={COLORS.goldLight} />
                      <Text style={styles.menuText}>Customer Support</Text>
                    </View>
                    <Text style={styles.menuArrow}>›</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={onSignOut}
                  >
                    <View style={styles.menuLeft}>
                      <MenuIcon name="out" color={COLORS.err} />
                      <Text style={[styles.menuText, { color: COLORS.err }]}>Sign out</Text>
                    </View>
                    <Text style={[styles.menuArrow, { color: COLORS.err }]}>›</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.menuItem} onPress={onClose}>
                    <View style={styles.menuLeft}>
                      <MenuIcon name="close" color={COLORS.mute} />
                      <Text style={[styles.menuText, { color: COLORS.mute }]}>Close</Text>
                    </View>
                    <Text style={[styles.menuArrow, { color: COLORS.mute }]}>×</Text>
                  </TouchableOpacity>
                </View>
              </>
          </ScrollView>
          ) : (
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: COLORS.line }}>
                <TouchableOpacity
                  style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: COLORS.lineBright, backgroundColor: COLORS.card2, alignItems: "center", justifyContent: "center" }}
                  onPress={() => {
                    setErr("");
                    setOkMsg("");
                    setMode("profile");
                  }}
                >
                  <Text style={{ color: COLORS.goldLight, fontSize: 22, lineHeight: 24, marginTop: -2 }}>‹</Text>
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 9.5, letterSpacing: 2.2, color: COLORS.goldLight, fontWeight: "600" }}>AURELIA</Text>
                  <Text style={[styles.title, { fontSize: 20 }]} numberOfLines={1}>Customer Support</Text>
                </View>
              </View>

              <ScrollView
                style={{ flex: 1, marginVertical: 8 }}
                contentContainerStyle={!supMsgs.length ? { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingVertical: 16 } : { gap: 8, paddingVertical: 8 }}
              >
                {!supMsgs.length ? (
                  <View style={{ width: "100%", alignItems: "center", gap: 16 }}>
                    <View style={{ alignSelf: "center", backgroundColor: COLORS.card2, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, padding: 13, maxWidth: "90%" }}>
                      <Text style={{ color: COLORS.ivory, fontSize: 13.5, lineHeight: 20, textAlign: "center" }}>
                        Welcome{userName ? `, ${userName}` : ""} to Aurelia Customer Support! How can I help you today?
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, paddingHorizontal: 8 }}>
                      {SUP_PROBLEMS.map((q) => (
                        <TouchableOpacity
                          key={q}
                          style={{ borderWidth: 1, borderColor: COLORS.lineBright, backgroundColor: COLORS.card2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}
                          onPress={() => handleSupportChat(q)}
                        >
                          <Text style={{ color: COLORS.ivory, fontSize: 12.5 }}>{q}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                ) : (
                  supMsgs.map((m, i) => (
                    <View
                      key={i}
                      style={{
                        alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                        backgroundColor: m.role === "user" ? COLORS.gold : COLORS.card2,
                        borderWidth: m.role === "user" ? 0 : 1,
                        borderColor: COLORS.line,
                        borderRadius: 12,
                        padding: 11,
                        maxWidth: "88%",
                      }}
                    >
                      <Text style={{ color: m.role === "user" ? COLORS.darkText : COLORS.ivory, fontSize: 13.5, lineHeight: 19 }}>
                        {m.content}
                      </Text>
                    </View>
                  ))
                )}
              </ScrollView>

              {err ? <Text style={styles.err}>{err}</Text> : null}
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center", marginTop: 4 }}>
                <TextInput
                  style={[styles.input, { flex: 1, marginTop: 0 }]}
                  value={supInput}
                  onChangeText={setSupInput}
                  maxLength={1000}
                  placeholder="Describe your issue or ask a question..."
                  placeholderTextColor={COLORS.mute}
                  editable={!busy}
                  onSubmitEditing={() => handleSupportChat()}
                />
                <TouchableOpacity
                  style={[styles.cta, { marginTop: 0, paddingHorizontal: 16, paddingVertical: 12 }, busy && { opacity: 0.6 }]}
                  disabled={busy}
                  onPress={() => handleSupportChat()}
                >
                  <Text style={styles.ctaText}>{busy ? "..." : "SEND"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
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
  title: {
    fontFamily: SERIF,
    fontSize: 28,
    color: COLORS.ivory,
    marginBottom: 6,
  },
  mute: {
    color: COLORS.mute,
    fontSize: 13,
    marginBottom: 8,
  },
  label: {
    marginTop: 14,
    marginBottom: 6,
    fontSize: 10.5,
    letterSpacing: 2.2,
    color: COLORS.mute,
  },
  emailText: {
    color: COLORS.ivory,
    fontSize: 15,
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
  textarea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  err: {
    color: COLORS.err,
    fontSize: 13,
    marginTop: 10,
  },
  ok: {
    color: COLORS.gold,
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
  themeSeg: {
    flexDirection: "row",
    gap: 6,
    padding: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.lineBright,
    backgroundColor: COLORS.bg,
    marginTop: 16,
  },
  themeSegBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  themeSegOn: {
    backgroundColor: COLORS.gold,
  },
  themeSegInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  themeSegTxt: {
    color: COLORS.mute,
    fontSize: 13,
    letterSpacing: 0.4,
    fontWeight: "600",
  },
  themeSegTxtOn: {
    color: COLORS.darkText,
  },
  menuList: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    gap: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    backgroundColor: COLORS.card2,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  menuText: {
    color: COLORS.ivory,
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  menuArrow: {
    color: COLORS.gold,
    fontSize: 18,
    lineHeight: 18,
  },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 40,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  pillText: {
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 2,
  },
});
