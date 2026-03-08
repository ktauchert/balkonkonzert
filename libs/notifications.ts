import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { birdTimeline } from "../data/birdTimeline";
import { getSunrise } from "./sun";

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("bird-songs", {
      name: "Vogelgesang",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: "default",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function scheduleNotifications(): Promise<void> {
  // Cancel all existing notifications first
  await Notifications.cancelAllScheduledNotificationsAsync();

  const sunrise = getSunrise();
  const now = new Date();

  // Group birds by 10-minute intervals
  const intervals = new Map<number, string[]>();

  birdTimeline.forEach((bird) => {
    const birdTime = new Date(sunrise);
    birdTime.setMinutes(birdTime.getMinutes() + bird.offset);

    // Only schedule future notifications
    if (birdTime > now) {
      // Round to nearest 10-minute interval
      const intervalKey = Math.floor(bird.offset / 10) * 10;
      if (!intervals.has(intervalKey)) {
        intervals.set(intervalKey, []);
      }
      intervals.get(intervalKey)!.push(bird.name);
    }
  });

  // Schedule notifications for each interval
  for (const [offsetMinutes, birds] of intervals) {
    const notificationTime = new Date(sunrise);
    notificationTime.setMinutes(notificationTime.getMinutes() + offsetMinutes);

    // Only schedule if in the future
    if (notificationTime > now) {
      const birdList = birds.join(", ");
      const title =
        birds.length === 1
          ? `${birds[0]} beginnt zu singen! 🐦`
          : `${birds.length} Vögel beginnen zu singen! 🐦`;

      const secondsUntil = Math.floor(
        (notificationTime.getTime() - now.getTime()) / 1000,
      );

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body: birdList,
          sound: "default",
          data: { birds, offsetMinutes },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: secondsUntil,
          channelId: "bird-songs",
        },
      });
    }
  }
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getScheduledNotificationsCount(): Promise<number> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.length;
}

/**
 * Schedule a test notification 15 seconds from now.
 * Use this to verify notifications work while the app is backgrounded or closed.
 */
export async function scheduleTestNotification(): Promise<void> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("bird-songs", {
      name: "Vogelgesang",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: "default",
    });
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Testbenachrichtigung 🐦",
      body: "Benachrichtigungen funktionieren! Der Gartenrotschwanz beginnt gleich zu singen.",
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 15,
      channelId: "bird-songs",
    },
  });
}
