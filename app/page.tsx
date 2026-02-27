"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useLocation } from "@/hooks/useLocation";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import HeroWidget from "@/components/HeroWidget";
import PrayerTimeline from "@/components/PrayerTimeline";
import RamadanPanel from "@/components/RamadanPanel";
import QiblaCompass from "@/components/QiblaCompass";
import LocationPill from "@/components/LocationPill";
import SettingsDrawer from "@/components/SettingsDrawer";

// WebGL is client-only and heavy — lazy load to avoid SSR issues
const WebGLBackground = dynamic(
  () => import("@/components/WebGLBackground"),
  { ssr: false }
);

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Initialize location and prayer times
  useLocation();
  usePrayerTimes();

  return (
    <>
      {/* Animated WebGL background */}
      <WebGLBackground />

      {/* Main scrollable layout */}
      <main className="relative min-h-dvh flex flex-col max-w-md mx-auto">
        {/* Top bar: location + settings gear */}
        <div className="fixed top-0 left-0 right-0 z-30 max-w-md mx-auto flex items-start">
          {/* LocationPill has its own px-4 pt-4 */}
          <div className="flex-1 relative">
            <LocationPill />
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="glass w-10 h-10 flex items-center justify-center rounded-full text-white/70 mt-4 mr-4 flex-shrink-0"
            aria-label="Open settings"
          >
            ⚙
          </button>
        </div>

        {/* Hero: full-viewport prayer countdown */}
        <HeroWidget />

        {/* Scrollable bottom panels */}
        <section className="flex flex-col gap-0 pb-8">
          <PrayerTimeline />
          <RamadanPanel />
          <QiblaCompass />
        </section>
      </main>

      {/* Settings drawer */}
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
