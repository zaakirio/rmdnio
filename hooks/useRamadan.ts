"use client";

import { useAppStore } from "@/store/appStore";
import { useCountdown } from "./useCountdown";

export function useRamadan() {
  const ramadan = useAppStore((s) => s.ramadan);
  const settings = useAppStore((s) => s.settings);
  const showPanel = settings.showRamadanPanel || ramadan.isRamadan;

  const suhoorCountdown = useCountdown(
    ramadan.suhoorTime ? new Date(ramadan.suhoorTime) : null
  );
  const iftarCountdown = useCountdown(
    ramadan.iftarTime ? new Date(ramadan.iftarTime) : null
  );

  return {
    ...ramadan,
    showPanel,
    suhoorCountdown,
    iftarCountdown,
  };
}
