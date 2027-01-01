import React, { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { apiFetch } from "../api";
import { blank, cleanData } from "../aureliaLogic";
import { COLORS, SERIF, useTheme } from "../theme";

export default function AuthScreen({ onAuthenticated, onDemo }) {
  const { colors: COLORS } = useTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);
  const [authMode, setAuthMode] = useState("register"); // register | login | reset
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpMsg, setOtpMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(false);

  const sendOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    setErr("");
    setOtpMsg("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
      return setErr("Please enter a valid email address first.");
    }
    setOtpCooldown(true);
    try {
      const { ok, data } = await apiFetch("/api/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({
          email: cleanEmail,
          purpose: authMode === "reset" ? "reset" : "register",
        }),
      });
      if (!ok) {
        setOtpCooldown(false);
        return setErr(data.error || "Could not send verification code.");
      }
      setOtpMsg("Verification code sent. Check your inbox.");
      setTimeout(() => setOtpCooldown(false), (data.cooldownSeconds || 60) * 1000);
    } catch {
      setOtpCooldown(false);
      setErr("Could not reach Aurelia. Check your connection.");
    }
  };

  const submit = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanOtp = otpCode.trim();
    setErr("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
      return setErr("Please enter a valid email address.");
    }
    if (authMode === "register" && !cleanName) {
      return setErr("Please enter your name.");
    }
    if (
      ((authMode === "register" || authMode === "reset") && password.length < 8) ||
      !password ||
      password.length > 72
    ) {
      return setErr("Your password must be between 8 and 72 characters.");
    }
    if (authMode === "reset" && !/^\d{6}$/.test(cleanOtp)) {
      return setErr("Please enter the 6-digit verification code.");
    }

    const endpoint =
      authMode === "register"
        ? "/api/auth/register"
        : authMode === "reset"
          ? "/api/auth/reset-password"
          : "/api/auth/login";
    const payload =
      authMode === "register"
        ? {
            email: cleanEmail,
            password,
            name: cleanName,
            data: { ...blank(), name: cleanName },
            ...(cleanOtp ? { otpCode: cleanOtp } : {}),
          }
        : authMode === "reset"
          ? { email: cleanEmail, code: cleanOtp, password }
          : { email: cleanEmail, password };

    setBusy(true);
    try {
      const { ok, data } = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!ok) {
        return setErr(data.error || "Your request could not be completed.");
      }
      const userData = cleanData(data.user?.data) || blank();
      userData.name = data.user?.name || userData.name;
      onAuthenticated(data.user.email, userData);
    } catch {
      setErr("Could not reach Aurelia. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.logo}>AURELIA</Text>
      <Text style={styles.subLogo}>THE HABIT TRACKER</Text>
      <Text style={styles.h1}>Welcome</Text>
      <Text style={styles.mute}>Your best year starts here.</Text>

      <View style={styles.modeRow}>
        {[
          ["register", "Create account"],
          ["login", "Sign in"],
          ["reset", "Reset password"],
        ].map(([k, l]) => (
          <TouchableOpacity
            key={k}
            style={[styles.pill, authMode === k && styles.pillOn]}
            onPress={() => {
              setAuthMode(k);
              setErr("");
              setOtpMsg("");
            }}
          >
            <Text style={[styles.pillText, authMode === k && styles.pillTextOn]}>
              {l}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>EMAIL ADDRESS</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@example.com"
          placeholderTextColor={COLORS.mute}
        />

        {authMode === "register" ? (
          <>
            <Text style={styles.label}>YOUR NAME</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              maxLength={30}
              placeholder="Your name"
              placeholderTextColor={COLORS.mute}
            />
          </>
        ) : null}

        <Text style={styles.label}>
          {authMode === "reset" ? "NEW PASSWORD" : "PASSWORD"}
        </Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          maxLength={72}
          placeholder="••••••••"
          placeholderTextColor={COLORS.mute}
        />

        {authMode === "register" || authMode === "reset" ? (
          <>
            <Text style={styles.label}>EMAIL VERIFICATION CODE (6 DIGITS)</Text>
            <View style={styles.otpRow}>
              <TextInput
                style={[styles.input, { flex: 1, textAlign: "center", letterSpacing: 4 }]}
                value={otpCode}
                onChangeText={setOtpCode}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="123456"
                placeholderTextColor={COLORS.mute}
              />
              <TouchableOpacity
                style={[styles.pill, otpCooldown && { opacity: 0.5 }]}
                disabled={otpCooldown}
                onPress={sendOtp}
              >
                <Text style={styles.pillText}>SEND CODE</Text>
              </TouchableOpacity>
            </View>
            {otpMsg ? <Text style={styles.okMsg}>{otpMsg}</Text> : null}
          </>
        ) : null}

        {err ? <Text style={styles.err}>{err}</Text> : null}

        <TouchableOpacity
          style={[styles.cta, busy && { opacity: 0.6 }]}
          disabled={busy}
          onPress={submit}
        >
          <Text style={styles.ctaText}>
            {busy
              ? "PLEASE WAIT..."
              : authMode === "register"
                ? "CREATE ACCOUNT"
                : authMode === "reset"
                  ? "RESET PASSWORD"
                  : "SIGN IN"}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.pill, { marginTop: 18 }]} onPress={onDemo}>
        <Text style={styles.pillText}>PREVIEW DEMO</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 40,
    alignItems: "center",
  },
  logo: {
    fontFamily: SERIF,
    fontSize: 30,
    letterSpacing: 11,
    color: COLORS.gold,
  },
  subLogo: {
    fontSize: 9.5,
    letterSpacing: 5,
    color: COLORS.mute,
    marginTop: 4,
  },
  h1: {
    fontFamily: SERIF,
    fontSize: 34,
    color: COLORS.ivory,
    marginTop: 28,
  },
  mute: {
    color: COLORS.mute,
    fontSize: 13.5,
    marginTop: 4,
  },
  modeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 18,
  },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: "center",
  },
  pillOn: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },
  pillText: {
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  pillTextOn: {
    color: COLORS.darkText,
    fontWeight: "600",
  },
  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 8,
    padding: 20,
    marginTop: 16,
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
  otpRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  okMsg: {
    color: COLORS.gold,
    fontSize: 12.5,
    marginTop: 6,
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
    marginTop: 18,
  },
  ctaText: {
    color: COLORS.darkText,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2.6,
  },
});
