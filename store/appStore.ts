"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MethodKey } from "@/lib/prayerEngine";
import type { PrayerName, PrayerTimesResult, CurrentNextPrayer } from "@/lib/prayerEngine";

// ── Types ──────────────────────────────────────────────────────────────

export interface LocationState {
  lat: number | null;
  lng: number | null;
  city: string;
  country: string;
  countryCode: string;
  source: "gps" | "ip" | "manual" | "none";
}

export interface SettingsState {
  method: MethodKey;
  madhab: "Hanafi" | "Shafi";
  timeFormat: "12h" | "24h";
  notifications: boolean;
  language: "en" | "ar";
  showRamadanPanel: boolean; // force-show for testing
}

export interface PrayerTimesState {
  today: PrayerTimesResult | null;
  tomorrow: PrayerTimesResult | null;
  currentNext: CurrentNextPrayer | null;
  lastFetched: string | null; // ISO date string YYYY-MM-DD
}

export interface RamadanState {
  isRamadan: boolean;
  dayOfRamadan: number;
  suhoorTime: Date | null;
  iftarTime: Date | null;
  fastingStreak: number;
  lastFastDate: string | null;
}

// ── Store ──────────────────────────────────────────────────────────────

interface AppStore {
  location: LocationState;
  settings: SettingsState;
  prayerTimes: PrayerTimesState;
  ramadan: RamadanState;

  setLocation: (loc: Partial<LocationState>) => void;
  setSettings: (s: Partial<SettingsState>) => void;
  setPrayerTimes: (pt: Partial<PrayerTimesState>) => void;
  setRamadan: (r: Partial<RamadanState>) => void;
  recordFast: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      location: {
        lat: null,
        lng: null,
        city: "",
        country: "",
        countryCode: "",
        source: "none",
      },

      settings: {
        method: "MuslimWorldLeague",
        madhab: "Shafi",
        timeFormat: "12h",
        notifications: false,
        language: "en",
        showRamadanPanel: false,
      },

      prayerTimes: {
        today: null,
        tomorrow: null,
        currentNext: null,
        lastFetched: null,
      },

      ramadan: {
        isRamadan: false,
        dayOfRamadan: 0,
        suhoorTime: null,
        iftarTime: null,
        fastingStreak: 0,
        lastFastDate: null,
      },

      setLocation: (loc) =>
        set((state) => ({ location: { ...state.location, ...loc } })),

      setSettings: (s) =>
        set((state) => ({ settings: { ...state.settings, ...s } })),

      setPrayerTimes: (pt) =>
        set((state) => ({ prayerTimes: { ...state.prayerTimes, ...pt } })),

      setRamadan: (r) =>
        set((state) => ({ ramadan: { ...state.ramadan, ...r } })),

      recordFast: () => {
        const today = new Date().toISOString().split("T")[0];
        const { ramadan } = get();
        if (ramadan.lastFastDate === today) return;

        const yesterday = new Date(Date.now() - 86400000)
          .toISOString()
          .split("T")[0];
        const streak =
          ramadan.lastFastDate === yesterday ? ramadan.fastingStreak + 1 : 1;

        set((state) => ({
          ramadan: { ...state.ramadan, fastingStreak: streak, lastFastDate: today },
        }));
      },
    }),
    {
      name: "islamic-companion-store",
      partialize: (state) => ({
        location: state.location,
        settings: state.settings,
        ramadan: {
          fastingStreak: state.ramadan.fastingStreak,
          lastFastDate: state.ramadan.lastFastDate,
        },
      }),
    }
  )
);
