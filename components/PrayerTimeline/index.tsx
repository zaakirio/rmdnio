"use client";

import { motion } from "framer-motion";
import { useAppStore } from "@/store/appStore";
import { PRAYER_ARABIC } from "@/lib/prayerEngine";
import type { PrayerName, PrayerTimesResult } from "@/lib/prayerEngine";

const PRAYER_ORDER: PrayerName[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

const PRAYER_LATIN: Record<PrayerName, string> = {
  fajr: "Fajr",
  sunrise: "Shuruq",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

function formatTime(date: Date, format: "12h" | "24h"): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: format === "12h",
  });
}

function getPrayerStatus(
  name: PrayerName,
  times: PrayerTimesResult,
  currentPrayer: PrayerName,
  nextPrayer: PrayerName
): "completed" | "current" | "upcoming" {
  const now = new Date();
  const prayerTime = times[name];
  if (now > prayerTime && name !== currentPrayer) return "completed";
  if (name === currentPrayer) return "current";
  return "upcoming";
}

interface PrayerPillProps {
  name: PrayerName;
  time: Date;
  status: "completed" | "current" | "upcoming";
  timeFormat: "12h" | "24h";
}

function PrayerPill({ name, time, status, timeFormat }: PrayerPillProps) {
  const isCompleted = status === "completed";
  const isCurrent = status === "current";

  return (
    <motion.div
      layout
      className={`
        flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl min-w-[76px] flex-shrink-0
        transition-colors
        ${isCurrent
          ? "glass glow-pulse border-white/30"
          : isCompleted
          ? "bg-white/5 border border-white/10"
          : "bg-white/5 border border-transparent"
        }
      `}
      animate={isCurrent ? { scale: [1, 1.03, 1] } : { scale: 1 }}
      transition={isCurrent ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
    >
      {/* Arabic name */}
      <span
        className={`arabic text-xs ${isCurrent ? "text-white" : "text-white/60"}`}
        dir="rtl"
        lang="ar"
      >
        {PRAYER_ARABIC[name]}
      </span>

      {/* Latin name */}
      <span className={`text-[10px] tracking-wider uppercase ${isCurrent ? "text-white/80" : "text-white/40"}`}>
        {PRAYER_LATIN[name]}
      </span>

      {/* Time */}
      <span className={`text-sm font-mono font-medium ${isCurrent ? "text-white" : isCompleted ? "text-white/40 line-through" : "text-white/70"}`}>
        {formatTime(time, timeFormat)}
      </span>

      {/* Status icon */}
      <span className="text-sm" aria-label={status}>
        {isCompleted ? "✓" : isCurrent ? "⏵" : "·"}
      </span>
    </motion.div>
  );
}

export default function PrayerTimeline() {
  const prayerTimes = useAppStore((s) => s.prayerTimes);
  const settings = useAppStore((s) => s.settings);
  const currentNext = prayerTimes.currentNext;
  const today = prayerTimes.today;

  if (!today || !currentNext) return null;

  return (
    <section className="w-full px-4 pb-6">
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {PRAYER_ORDER.map((name) => {
          const time = today[name];
          const status = getPrayerStatus(name, today, currentNext.current, currentNext.next);
          return (
            <PrayerPill
              key={name}
              name={name}
              time={time}
              status={status}
              timeFormat={settings.timeFormat}
            />
          );
        })}
      </div>
    </section>
  );
}
