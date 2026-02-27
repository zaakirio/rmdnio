"use client";

import type { PrayerTimesResult } from "./prayerEngine";
import { PRAYER_ARABIC } from "./prayerEngine";
import type { PrayerName } from "./prayerEngine";

const PRAYER_ORDER: PrayerName[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

let scheduledTimers: ReturnType<typeof setTimeout>[] = [];

export function cancelAllPrayerNotifications() {
  scheduledTimers.forEach(clearTimeout);
  scheduledTimers = [];
}

export function schedulePrayerNotifications(times: PrayerTimesResult) {
  if (typeof window === "undefined") return;
  if (Notification.permission !== "granted") return;

  cancelAllPrayerNotifications();

  const now = Date.now();

  PRAYER_ORDER.forEach((name) => {
    const prayerMs = times[name].getTime();
    const delay = prayerMs - now;
    if (delay <= 0) return; // Already passed

    const timer = setTimeout(() => {
      const n = new Notification(`${PRAYER_ARABIC[name]} • Prayer Time`, {
        body: `It is time for ${name.charAt(0).toUpperCase() + name.slice(1)} prayer`,
        icon: "/icons/icon-192.png",
        tag: `prayer-${name}`,
        silent: false,
      });
      // Auto-close after 10s
      setTimeout(() => n.close(), 10_000);
    }, delay);

    scheduledTimers.push(timer);
  });
}
