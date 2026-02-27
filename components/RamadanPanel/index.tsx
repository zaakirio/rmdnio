"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRamadan } from "@/hooks/useRamadan";
import { useAppStore } from "@/store/appStore";
import { formatCountdown } from "@/hooks/useCountdown";

// ── Animated crescent SVG ──────────────────────────────────────────────

function CrescentFill({ dayOfRamadan, total = 30 }: { dayOfRamadan: number; total?: number }) {
  const progress = Math.min(dayOfRamadan / total, 1);
  const r = 40;
  const circumference = Math.PI * r; // half circle for crescent
  const offset = circumference * (1 - progress);

  return (
    <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
      {/* Outer circle (moon outline) */}
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
      {/* Fill arc */}
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#c9a84c"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circumference * 2}
        strokeDashoffset={circumference + offset}
        transform="rotate(-90 50 50)"
        className="transition-all duration-1000"
      />
      {/* Crescent shape */}
      <path
        d="M50 10 A40 40 0 1 1 50 90 A30 30 0 1 0 50 10Z"
        fill="rgba(201, 168, 76, 0.15)"
        stroke="rgba(201, 168, 76, 0.5)"
        strokeWidth="1"
      />
      {/* Day number */}
      <text x="50" y="55" textAnchor="middle" className="text-xs" fill="white" fontSize="14" fontWeight="bold">
        {dayOfRamadan}
      </text>
    </svg>
  );
}

// ── Countdown card ─────────────────────────────────────────────────────

function CountdownCard({ label, arabicLabel, countdown, timeFormat }: {
  label: string;
  arabicLabel: string;
  countdown: { hours: number; minutes: number; seconds: number };
  timeFormat: "12h" | "24h";
}) {
  return (
    <div className="glass flex-1 p-3 text-center rounded-xl">
      <p className="arabic text-sm text-white/60 mb-0.5" dir="rtl" lang="ar">{arabicLabel}</p>
      <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">{label}</p>
      <p className="font-mono text-xl font-semibold text-white tabular-nums">
        {formatCountdown(countdown as Parameters<typeof formatCountdown>[0], timeFormat)}
      </p>
    </div>
  );
}

// ── Main RamadanPanel ──────────────────────────────────────────────────

export default function RamadanPanel() {
  const [expanded, setExpanded] = useState(true);
  const ramadan = useRamadan();
  const settings = useAppStore((s) => s.settings);
  const recordFast = useAppStore((s) => s.recordFast);

  if (!ramadan.showPanel) return null;

  return (
    <section className="w-full px-4 pb-4">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between glass p-4 rounded-2xl mb-2"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">🌙</span>
          <div className="text-left">
            <p className="arabic text-lg text-white" dir="rtl" lang="ar">رمضان المبارك</p>
            <p className="text-xs text-white/50">Ramadan Mubarak</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-white/60 text-sm">Day {ramadan.dayOfRamadan} / 30</span>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            className="text-white/40"
          >
            ▼
          </motion.span>
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="glass p-4 rounded-2xl flex flex-col gap-4">
              {/* Crescent + day info */}
              <div className="flex items-center gap-4">
                <CrescentFill dayOfRamadan={ramadan.dayOfRamadan} />
                <div className="flex-1">
                  <p className="text-white font-semibold text-lg">
                    {30 - ramadan.dayOfRamadan} days remaining
                  </p>
                  <p className="text-white/50 text-sm mt-0.5">
                    Fasting streak: {ramadan.fastingStreak} {ramadan.fastingStreak === 1 ? "day" : "days"} 🔥
                  </p>
                </div>
              </div>

              {/* Suhoor / Iftar countdowns */}
              <div className="flex gap-2">
                <CountdownCard
                  label="Suhoor ends"
                  arabicLabel="السحور"
                  countdown={ramadan.suhoorCountdown}
                  timeFormat={settings.timeFormat}
                />
                <CountdownCard
                  label="Iftar"
                  arabicLabel="الإفطار"
                  countdown={ramadan.iftarCountdown}
                  timeFormat={settings.timeFormat}
                />
              </div>

              {/* Record fast button */}
              <button
                onClick={recordFast}
                className="w-full py-2.5 rounded-xl border border-white/20 text-white/70 text-sm hover:bg-white/10 transition-colors active:scale-95"
              >
                ✓ Record today&apos;s fast
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
