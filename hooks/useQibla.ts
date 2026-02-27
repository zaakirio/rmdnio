"use client";

import { useState, useEffect, useCallback } from "react";
import { Coordinates, Qibla } from "adhan";
import { useAppStore } from "@/store/appStore";

export interface QiblaState {
  bearing: number | null;       // degrees from North, toward Kaaba
  deviceHeading: number | null; // compass heading of device
  needleAngle: number | null;   // bearing - deviceHeading
  permissionGranted: boolean;
  permissionDenied: boolean;
  requestPermission: () => void;
}

export function useQibla(): QiblaState {
  const location = useAppStore((s) => s.location);
  const [bearing, setBearing] = useState<number | null>(null);
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Compute Qibla bearing when location changes
  useEffect(() => {
    if (location.lat === null || location.lng === null) return;
    const coords = new Coordinates(location.lat, location.lng);
    const qibla = Qibla(coords);
    setBearing(qibla);
  }, [location.lat, location.lng]);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    // webkitCompassHeading is iOS, alpha (with adjustments) for Android
    const heading =
      (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading ??
      (event.absolute && event.alpha !== null ? 360 - event.alpha : null);

    if (heading !== null) setDeviceHeading(heading);
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof window === "undefined") return;

    // iOS 13+ requires explicit permission
    const DeviceOrientationEventAny = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof DeviceOrientationEventAny.requestPermission === "function") {
      try {
        const result = await DeviceOrientationEventAny.requestPermission();
        if (result === "granted") {
          setPermissionGranted(true);
          window.addEventListener("deviceorientation", handleOrientation, true);
        } else {
          setPermissionDenied(true);
        }
      } catch {
        setPermissionDenied(true);
      }
    } else {
      // Android / desktop — no permission needed
      setPermissionGranted(true);
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
  }, [handleOrientation]);

  // Auto-request on mount (non-iOS)
  useEffect(() => {
    const DeviceOrientationEventAny = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    if (typeof DeviceOrientationEventAny.requestPermission !== "function") {
      setPermissionGranted(true);
      window.addEventListener("deviceorientation", handleOrientation, true);
      return () => {
        window.removeEventListener("deviceorientation", handleOrientation, true);
      };
    }
  }, [handleOrientation]);

  const needleAngle =
    bearing !== null && deviceHeading !== null
      ? ((bearing - deviceHeading) % 360 + 360) % 360
      : bearing;

  return {
    bearing,
    deviceHeading,
    needleAngle,
    permissionGranted,
    permissionDenied,
    requestPermission,
  };
}
