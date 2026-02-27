"use client";

import { useEffect, useCallback } from "react";
import { useAppStore } from "@/store/appStore";
import { reverseGeocode, getIPLocation } from "@/lib/geocoding";
import { getMethodForCountry } from "@/lib/prayerEngine";

export function useLocation() {
  const setLocation = useAppStore((s) => s.setLocation);
  const setSettings = useAppStore((s) => s.setSettings);
  const location = useAppStore((s) => s.location);

  const applyLocation = useCallback(
    async (lat: number, lng: number, source: "gps" | "ip" | "manual") => {
      setLocation({ lat, lng, source });
      try {
        const geo = await reverseGeocode(lat, lng);
        setLocation({ ...geo });
        const method = getMethodForCountry(geo.countryCode);
        setSettings({ method });
      } catch {
        // Reverse geocode failed — keep coordinates without city info
      }
    },
    [setLocation, setSettings]
  );

  const requestGPS = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      await fallbackToIP();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await applyLocation(pos.coords.latitude, pos.coords.longitude, "gps");
      },
      async () => {
        await fallbackToIP();
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }, [applyLocation]);

  const fallbackToIP = useCallback(async () => {
    try {
      const geo = await getIPLocation();
      setLocation({ ...geo, source: "ip" });
      const method = getMethodForCountry(geo.countryCode);
      setSettings({ method });
    } catch {
      // Last resort: use Makkah coordinates
      setLocation({
        lat: 21.4225,
        lng: 39.8262,
        city: "Makkah",
        country: "Saudi Arabia",
        countryCode: "SA",
        source: "ip",
      });
      setSettings({ method: "UmmAlQura" });
    }
  }, [setLocation, setSettings]);

  useEffect(() => {
    // Only auto-detect if we don't have a location yet
    if (location.source === "none" || location.lat === null) {
      requestGPS();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { location, requestGPS, applyLocation };
}
