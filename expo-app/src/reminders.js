import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { isTime } from "./aureliaLogic";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermissions() {
  if (Platform.OS === "web") return false;
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("aurelia-reminders", {
        name: "Task Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 150, 250],
        sound: "default",
      });
    }
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    return Boolean(req.granted);
  } catch {
    return false;
  }
}

export async function syncTaskReminders(tasks = []) {
  if (Platform.OS === "web") return;
  const timed = tasks.filter((t) => t && t.time && isTime(t.time));
  if (!timed.length) {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch {}
    return;
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {}

  for (const t of timed) {
    const [hour, minute] = t.time.split(":").map(Number);
    const content = {
      title: "Aurelia Reminder",
      body: `${t.name} is due now. Stay consistent!`,
      sound: "default",
      ...(Platform.OS === "android" ? { channelId: "aurelia-reminders" } : {}),
    };

    try {
      if (t.repeat === "daily") {
        await Notifications.scheduleNotificationAsync({
          content,
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour,
            minute,
          },
        });
      } else if (t.repeat === "days" && Array.isArray(t.days)) {
        for (const wd of t.days) {
          await Notifications.scheduleNotificationAsync({
            content,
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: wd + 1,
              hour,
              minute,
            },
          });
        }
      } else if (t.repeat === "once" && t.start) {
        const [y, m, d] = t.start.split("-").map(Number);
        const fireDate = new Date(y, m - 1, d, hour, minute, 0);
        if (fireDate.getTime() > Date.now()) {
          await Notifications.scheduleNotificationAsync({
            content,
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: fireDate,
            },
          });
        }
      }
    } catch {}
  }
}
