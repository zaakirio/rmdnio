"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export interface CountdownTime {
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  progress: number; // 0–1 through current prayer window
}

function computeCountdown(
  targetTime: Date | null,
  windowStart: Date | null
): CountdownTime {
  if (!targetTime) {
    return { hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, progress: 0 };
  }

  const now = Date.now();
  const diff = Math.max(0, targetTime.getTime() - now);
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let progress = 0;
  if (windowStart) {
    const windowMs = targetTime.getTime() - windowStart.getTime();
    const elapsed = now - windowStart.getTime();
    progress = windowMs > 0 ? Math.min(1, Math.max(0, elapsed / windowMs)) : 0;
  }

  return { hours, minutes, seconds, totalSeconds, progress };
}

export function useCountdown(
  targetTime: Date | null,
  windowStart: Date | null = null,
  onExpire?: () => void
): CountdownTime {
  const [countdown, setCountdown] = useState<CountdownTime>(() =>
    computeCountdown(targetTime, windowStart)
  );
  const rafRef = useRef<number>(0);
  const prevExpired = useRef(false);

  const tick = useCallback(() => {
    const result = computeCountdown(targetTime, windowStart);
    setCountdown(result);

    if (result.totalSeconds === 0 && !prevExpired.current) {
      prevExpired.current = true;
      onExpire?.();
    } else if (result.totalSeconds > 0) {
      prevExpired.current = false;
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [targetTime, windowStart, onExpire]);

  useEffect(() => {
    prevExpired.current = false;
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [tick]);

  return countdown;
}

export function formatCountdown(
  ct: CountdownTime,
  format: "12h" | "24h" = "24h"
): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  if (format === "24h" || ct.hours > 0) {
    return `${pad(ct.hours)}:${pad(ct.minutes)}:${pad(ct.seconds)}`;
  }
  return `${pad(ct.minutes)}:${pad(ct.seconds)}`;
}
