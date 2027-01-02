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
import { apiFetch } from "../api";
import { SERIF, useTheme } from "../theme";
import MonogramAvatar from "./MonogramAvatar";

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
  const [supProvider, setSupProvider] = useState("AI Support");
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
      if (data.provider) setSupProvider(data.provider);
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

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.veil}>
        <View style={styles.sheet}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {mode === "profile" ? (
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
                {supReply ? (
                  <View style={{ marginTop: 10, padding: 12, borderRadius: 8, backgroundColor: COLORS.card2, borderWidth: 1, borderColor: COLORS.lineBright }}>
                    <Text style={{ color: COLORS.ivory, fontSize: 13.5, lineHeight: 20 }}>{supReply}</Text>
                  </View>
                ) : null}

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
                    <Text style={[styles.themeSegTxt, themeMode === "dark" && styles.themeSegTxtOn]}>
                      ☾  DARK
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.themeSegBtn, themeMode === "bright" && styles.themeSegOn]}
                    onPress={() => themeMode !== "bright" && onToggleTheme()}
                  >
                    <Text style={[styles.themeSegTxt, themeMode === "bright" && styles.themeSegTxtOn]}>
                      ☀  LIGHT
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.menuList}>
                  <TouchableOpacity style={styles.menuItem} onPress={handleShare}>
                    <Text style={styles.menuText}>SHARE WITH FRIENDS</Text>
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
                    <Text style={styles.menuText}>CUSTOMER SUPPORT</Text>
                    <Text style={styles.menuArrow}>›</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={onSignOut}
                  >
                    <Text style={[styles.menuText, { color: COLORS.err }]}>SIGN OUT</Text>
                    <Text style={[styles.menuArrow, { color: COLORS.err }]}>›</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.menuItem} onPress={onClose}>
                    <Text style={styles.menuText}>CLOSE</Text>
                    <Text style={styles.menuArrow}>×</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <View>
                    <Text style={styles.title}>Customer Support</Text>
                    <Text style={styles.mute}>{supProvider}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.pill, { marginTop: 0, paddingHorizontal: 14, paddingVertical: 6 }]}
                    onPress={() => {
                      setErr("");
                      setOkMsg("");
                      setMode("profile");
                    }}
                  >
                    <Text style={styles.pillText}>‹ BACK</Text>
                  </TouchableOpacity>
                </View>

                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 8 }}>
                  {["OTP not received", "Dark/Light mode", "Download Android App"].map((q) => (
                    <TouchableOpacity
                      key={q}
                      style={{ borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.card2, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 }}
                      onPress={() => handleSupportChat(q)}
                    >
                      <Text style={{ color: COLORS.ivory, fontSize: 12 }}>{q}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <ScrollView style={{ maxHeight: 250, minHeight: 130, marginVertical: 8 }}>
                  {!supMsgs.length ? (
                    <View style={{ alignSelf: "flex-start", backgroundColor: COLORS.card2, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, padding: 12 }}>
                      <Text style={{ color: COLORS.ivory, fontSize: 13.5, lineHeight: 20 }}>
                        Welcome{userName ? `, ${userName}` : ""} to Aurelia Customer Support! How can I help you today?
                      </Text>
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
                          marginBottom: 8,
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
                    placeholder="Ask Customer Support AI..."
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
              </>
            )}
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
  themeSegTxt: {
    color: COLORS.mute,
    fontSize: 12,
    letterSpacing: 1.8,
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
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    backgroundColor: COLORS.card2,
  },
  menuText: {
    color: COLORS.ivory,
    fontSize: 12,
    letterSpacing: 1.8,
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
