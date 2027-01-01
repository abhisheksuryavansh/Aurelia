import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "aurelia.session.token";

const DEFAULT_BASE = "https://aurelia-the-habit-tracer.onrender.com";

export const API_BASE = (process.env.EXPO_PUBLIC_API_URL || DEFAULT_BASE).replace(/\/$/, "");

let memoryToken = "";

export async function loadToken() {
  if (memoryToken) return memoryToken;
  try {
    memoryToken = (await AsyncStorage.getItem(TOKEN_KEY)) || "";
  } catch {
    memoryToken = "";
  }
  return memoryToken;
}

export async function saveToken(token) {
  memoryToken = token || "";
  try {
    if (memoryToken) {
      await AsyncStorage.setItem(TOKEN_KEY, memoryToken);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  } catch {}
}

export async function apiFetch(path, options = {}) {
  const token = await loadToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const nextToken = response.headers.get("x-aurelia-token");
  if (nextToken) {
    await saveToken(nextToken);
  }

  let data = {};
  try {
    data = await response.json();
  } catch {}

  return { ok: response.ok, status: response.status, data };
}
