"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/appStore";
import { searchCity } from "@/lib/geocoding";
import { METHOD_LABELS, getMethodForCountry } from "@/lib/prayerEngine";
import type { MethodKey } from "@/lib/prayerEngine";
import { useLocation } from "@/hooks/useLocation";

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

interface SearchResult {
  displayName: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
}

export default function LocationPill() {
  const location = useAppStore((s) => s.location);
  const settings = useAppStore((s) => s.settings);
  const setSettings = useAppStore((s) => s.setSettings);
  const { applyLocation } = useLocation();

  const [showSearch, setShowSearch] = useState(false);
  const [showMethod, setShowMethod] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showSearch) searchRef.current?.focus();
  }, [showSearch]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await searchCity(query);
        setResults(r);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectCity = async (r: SearchResult) => {
    setShowSearch(false);
    setQuery("");
    setResults([]);
    await applyLocation(r.lat, r.lng, "manual");
  };

  const flagEmoji = (code: string) => {
    if (!code || code.length !== 2) return "🌍";
    const codePoints = [...code.toUpperCase()].map(
      (c) => 127397 + c.charCodeAt(0)
    );
    return String.fromCodePoint(...codePoints);
  };

  return (
    <div className="flex items-center gap-2 px-4 pt-4">
      {/* Location pill */}
      <button
        onClick={() => { setShowSearch(true); setShowMethod(false); }}
        className="glass flex items-center gap-2 px-3 py-2 rounded-full text-sm flex-1 text-left"
      >
        <span>{flagEmoji(location.countryCode)}</span>
        <span className="text-white/80 truncate flex-1">
          {location.city || (location.lat !== null ? "Loading…" : "Set location")}
        </span>
        {location.source === "gps" && <span className="text-white/30 text-xs">GPS</span>}
        {location.source === "ip" && <span className="text-white/30 text-xs">~IP</span>}
      </button>

      {/* Method badge */}
      <button
        onClick={() => { setShowMethod((v) => !v); setShowSearch(false); }}
        className="glass px-3 py-2 rounded-full text-xs text-white/60 whitespace-nowrap"
      >
        {settings.method.replace(/([A-Z])/g, " $1").trim().split(" ")[0]}
      </button>

      {/* City search dropdown */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-16 left-4 right-4 glass rounded-2xl p-3 z-50"
          >
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city…"
              className="w-full bg-white/10 rounded-xl px-3 py-2 text-white placeholder-white/30 outline-none text-sm"
            />
            {searching && (
              <p className="text-white/30 text-xs px-1 pt-2">Searching…</p>
            )}
            {results.length > 0 && (
              <ul className="mt-2 flex flex-col gap-1 max-h-48 overflow-y-auto">
                {results.map((r, i) => (
                  <li key={i}>
                    <button
                      onClick={() => handleSelectCity(r)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 transition-colors text-sm text-white/80"
                    >
                      {r.city}, {r.country}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              onClick={() => { setShowSearch(false); setQuery(""); setResults([]); }}
              className="mt-2 text-white/30 text-xs px-1"
            >
              Cancel
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Method selector */}
      <AnimatePresence>
        {showMethod && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-16 right-4 glass rounded-2xl p-3 z-50 w-72"
          >
            <p className="text-white/50 text-xs px-1 mb-2 uppercase tracking-wider">
              Calculation Method
            </p>
            <ul className="flex flex-col gap-1 max-h-64 overflow-y-auto">
              {ALL_METHODS.map((m) => (
                <li key={m}>
                  <button
                    onClick={() => { setSettings({ method: m }); setShowMethod(false); }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                      settings.method === m
                        ? "bg-white/20 text-white"
                        : "text-white/60 hover:bg-white/10"
                    }`}
                  >
                    {METHOD_LABELS[m]}
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setShowMethod(false)}
              className="mt-2 text-white/30 text-xs px-1"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
