"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/appStore";
import { useCountdown, formatCountdown } from "@/hooks/useCountdown";
import { PRAYER_ARABIC, PRAYER_COLORS } from "@/lib/prayerEngine";
import type { PrayerName } from "@/lib/prayerEngine";

const PRAYER_LATIN: Record<PrayerName, string> = {
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

// ── Celestial Arc SVG ──────────────────────────────────────────────────

function CelestialArc({ progress, prayerName }: { progress: number; prayerName: PrayerName }) {
  const isNight = prayerName === "isha" || prayerName === "fajr";
  const r = 120;
  const cx = 200;
  const cy = 160;

  // Arc: start at left (180°) → right (0°)
  const angle = Math.PI - progress * Math.PI;
  const x = cx + r * Math.cos(angle);
  const y = cy - r * Math.sin(angle);

  return (
    <svg
      viewBox="0 0 400 180"
      className="w-full max-w-sm mx-auto opacity-60"
      aria-hidden="true"
    >
      {/* Arc path */}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="4 8"
        className="text-white/30"
      />
      {/* Celestial body */}
      <circle cx={x} cy={y} r="10" className="fill-current text-white/90" />
      {/* Glow */}
      <circle cx={x} cy={y} r="18" className="fill-current text-white/20" />
      {/* Moon crescent overlay for night */}
      {isNight && (
        <circle
          cx={x + 5}
          cy={y - 3}
          r="8"
          fill={PRAYER_COLORS[prayerName].deep}
        />
      )}
      {/* Horizon line */}
      <line
        x1={cx - r - 20}
        y1={cy}
        x2={cx + r + 20}
        y2={cy}
        stroke="currentColor"
        strokeWidth="1"
        className="text-white/20"
      />
    </svg>
  );
}

// ── Prayer card ────────────────────────────────────────────────────────

function PrayerCard({ prayerName, nextTime, windowStart }: {
  prayerName: PrayerName;
  nextTime: Date | null;
  windowStart: Date | null;
}) {
  const settings = useAppStore((s) => s.settings);
  const countdown = useCountdown(nextTime, windowStart);

  return (
    <motion.div
      key={prayerName}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-4 px-6"
    >
      {/* Celestial arc */}
      <CelestialArc progress={countdown.progress} prayerName={prayerName} />

      {/* Arabic prayer name */}
      <h1
        className="arabic text-5xl font-bold text-white drop-shadow-lg"
        dir="rtl"
        lang="ar"
      >
        {PRAYER_ARABIC[prayerName]}
      </h1>

      {/* Latin transliteration */}
      <p className="text-white/60 text-lg tracking-widest uppercase">
        {PRAYER_LATIN[prayerName]}
      </p>

      {/* Countdown */}
      <div className="mt-2">
        <p className="text-white/50 text-sm text-center mb-1 uppercase tracking-wider">
          Next prayer in
        </p>
        <p className="text-white font-mono text-5xl font-light tabular-nums tracking-tight">
          {formatCountdown(countdown, settings.timeFormat)}
        </p>
      </div>
    </motion.div>
  );
}

// ── Main HeroWidget ────────────────────────────────────────────────────

export default function HeroWidget() {
  const currentNext = useAppStore((s) => s.prayerTimes.currentNext);
  const location = useAppStore((s) => s.location);

  if (!currentNext) {
    return (
      <section className="h-dvh flex items-center justify-center">
        <div className="text-center">
          <div className="arabic text-4xl text-white/40 mb-4">
            {location.lat === null ? "جارٍ تحديد الموقع…" : "جارٍ حساب الأوقات…"}
          </div>
          <p className="text-white/30 text-sm">
            {location.lat === null ? "Detecting location…" : "Computing prayer times…"}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="h-dvh flex flex-col items-center justify-center pb-24">
      <AnimatePresence mode="wait">
        <PrayerCard
          key={currentNext.current}
          prayerName={currentNext.current}
          nextTime={new Date(currentNext.nextTime)}
          windowStart={new Date(currentNext.currentStartTime)}
        />
      </AnimatePresence>
    </section>
  );
}
