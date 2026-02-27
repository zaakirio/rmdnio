"use client";

import { useEffect, useCallback } from "react";
import { useAppStore } from "@/store/appStore";
import {
  getPrayerTimes,
  getCurrentAndNextPrayer,
} from "@/lib/prayerEngine";
import { isRamadan, toHijri } from "@/lib/hijri";
import { schedulePrayerNotifications } from "@/lib/notifications";

function todayKey(): string {
  return new Date().toISOString().split("T")[0];
}

export function usePrayerTimes() {
  const location = useAppStore((s) => s.location);
  const settings = useAppStore((s) => s.settings);
  const setPrayerTimes = useAppStore((s) => s.setPrayerTimes);
  const setRamadan = useAppStore((s) => s.setRamadan);
  const prayerTimes = useAppStore((s) => s.prayerTimes);

  const computeTimes = useCallback(() => {
    const { lat, lng } = location;
    if (lat === null || lng === null) return;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
      const todayTimes = getPrayerTimes(lat, lng, today, settings.method, settings.madhab);
      const tomorrowTimes = getPrayerTimes(lat, lng, tomorrow, settings.method, settings.madhab);
      const currentNext = getCurrentAndNextPrayer(todayTimes);

      setPrayerTimes({
        today: todayTimes,
        tomorrow: tomorrowTimes,
        currentNext,
        lastFetched: todayKey(),
      });

      // Schedule notifications if permission granted
      if (settings.notifications) {
        schedulePrayerNotifications(todayTimes);
      }

      // Ramadan detection
      const ramadanToday = isRamadan(today);
      if (ramadanToday) {
        const hijri = toHijri(today);
        setRamadan({
          isRamadan: true,
          dayOfRamadan: hijri.day,
          suhoorTime: todayTimes.fajr,
          iftarTime: todayTimes.maghrib,
        });
      } else {
        setRamadan({ isRamadan: false, dayOfRamadan: 0, suhoorTime: null, iftarTime: null });
      }
    } catch (err) {
      console.error("Prayer time computation failed:", err);
    }
  }, [location.lat, location.lng, settings.method, settings.madhab, settings.notifications]); // eslint-disable-line react-hooks/exhaustive-deps

  // Recompute when location/settings change or day rolls over
  useEffect(() => {
    computeTimes();

    // Schedule refresh at midnight
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();

    const timer = setTimeout(() => {
      computeTimes();
    }, msUntilMidnight + 1000);

    return () => clearTimeout(timer);
  }, [computeTimes]);

  // Update currentNext every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (!prayerTimes.today) return;
      const currentNext = getCurrentAndNextPrayer(prayerTimes.today);
      setPrayerTimes({ currentNext });
    }, 60_000);
    return () => clearInterval(interval);
  }, [prayerTimes.today, setPrayerTimes]);

  return { prayerTimes };
}
