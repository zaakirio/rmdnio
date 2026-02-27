"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/appStore";
import { toHijri, formatHijri } from "@/lib/hijri";
import type { MethodKey } from "@/lib/prayerEngine";
import { METHOD_LABELS } from "@/lib/prayerEngine";

const ALL_METHODS: MethodKey[] = [
  "MuslimWorldLeague",
  "NorthAmerica",
  "UmmAlQura",
  "Karachi",
  "Egyptian",
  "MoonsightingCommittee",
  "Singapore",
  "Kuwait",
  "Turkey",
  "Tehran",
];

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/10">
      <span className="text-white/70 text-sm">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          value ? "bg-[#c9a84c]" : "bg-white/20"
        }`}
        aria-checked={value}
        role="switch"
      >
        <motion.span
          animate={{ x: value ? 24 : 2 }}
          className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      </button>
    </div>
  );
}

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/10">
      <span className="text-white/70 text-sm">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="bg-white/10 text-white text-sm rounded-lg px-2 py-1 outline-none border border-white/20"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-gray-900">
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const settings = useAppStore((s) => s.settings);
  const location = useAppStore((s) => s.location);
  const setSettings = useAppStore((s) => s.setSettings);

  const hijriDate = formatHijri(toHijri(new Date()), settings.language === "ar" ? "ar" : "en");

  const requestNotifications = async () => {
    if ("Notification" in window) {
      const perm = await Notification.requestPermission();
      setSettings({ notifications: perm === "granted" });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40"
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 glass rounded-t-3xl p-6 max-h-[85dvh] overflow-y-auto"
          >
            {/* Handle */}
            <div className="w-10 h-1 bg-white/30 rounded-full mx-auto mb-6" />

            <h2 className="text-white text-lg font-semibold mb-1">Settings</h2>
            <p className="text-white/40 text-sm mb-6">{hijriDate}</p>

            {/* Location info */}
            <div className="mb-4">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Location</p>
              <p className="text-white/70 text-sm">
                {location.city || "Not set"}{location.country ? `, ${location.country}` : ""}
                {location.lat !== null && (
                  <span className="text-white/30 ml-2 text-xs">
                    ({location.lat.toFixed(3)}, {location.lng!.toFixed(3)})
                  </span>
                )}
              </p>
              <p className="text-white/30 text-xs mt-0.5">Source: {location.source}</p>
            </div>

            {/* Calculation Method */}
            <div className="mb-2">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Calculation</p>
              <Select
                label="Method"
                value={settings.method}
                options={ALL_METHODS.map((m) => ({ value: m, label: METHOD_LABELS[m] }))}
                onChange={(v) => setSettings({ method: v })}
              />
              <Select
                label="Madhab (Asr)"
                value={settings.madhab}
                options={[
                  { value: "Shafi", label: "Shafi'i / Maliki / Hanbali" },
                  { value: "Hanafi", label: "Hanafi" },
                ]}
                onChange={(v) => setSettings({ madhab: v as "Hanafi" | "Shafi" })}
              />
            </div>

            {/* Display */}
            <div className="mb-2">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-2 mt-4">Display</p>
              <Select
                label="Time format"
                value={settings.timeFormat}
                options={[
                  { value: "12h", label: "12-hour" },
                  { value: "24h", label: "24-hour" },
                ]}
                onChange={(v) => setSettings({ timeFormat: v as "12h" | "24h" })}
              />
              <Select
                label="Language"
                value={settings.language}
                options={[
                  { value: "en", label: "English" },
                  { value: "ar", label: "العربية" },
                ]}
                onChange={(v) => setSettings({ language: v as "en" | "ar" })}
              />
            </div>

            {/* Notifications */}
            <div className="mb-2">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-2 mt-4">Notifications</p>
              <Toggle
                label="Prayer time notifications"
                value={settings.notifications}
                onChange={(v) => {
                  if (v) requestNotifications();
                  else setSettings({ notifications: false });
                }}
              />
            </div>

            {/* Ramadan testing */}
            <div className="mb-2">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-2 mt-4">Testing</p>
              <Toggle
                label="Show Ramadan panel"
                value={settings.showRamadanPanel}
                onChange={(v) => setSettings({ showRamadanPanel: v })}
              />
            </div>

            {/* Close */}
            <button
              onClick={onClose}
              className="w-full mt-6 py-3 rounded-xl border border-white/20 text-white/60 text-sm hover:bg-white/10 transition-colors"
            >
              Done
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
