import {
  Coordinates,
  CalculationMethod,
  PrayerTimes,
  Prayer,
  Madhab,
  HighLatitudeRule,
  Rounding,
} from "adhan";

// ── Country → Calculation Method map ────────────────────────────────────
const COUNTRY_METHOD_MAP: Record<string, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
  // Muslim World League — Europe, most of Africa/Americas
  GB: CalculationMethod.MuslimWorldLeague,
  DE: CalculationMethod.MuslimWorldLeague,
  FR: CalculationMethod.MuslimWorldLeague,
  NL: CalculationMethod.MuslimWorldLeague,
  BE: CalculationMethod.MuslimWorldLeague,
  SE: CalculationMethod.MuslimWorldLeague,
  NO: CalculationMethod.MuslimWorldLeague,
  DK: CalculationMethod.MuslimWorldLeague,
  FI: CalculationMethod.MuslimWorldLeague,
  CH: CalculationMethod.MuslimWorldLeague,
  AT: CalculationMethod.MuslimWorldLeague,
  ES: CalculationMethod.MuslimWorldLeague,
  IT: CalculationMethod.MuslimWorldLeague,
  PT: CalculationMethod.MuslimWorldLeague,
  NG: CalculationMethod.MuslimWorldLeague,
  ZA: CalculationMethod.MuslimWorldLeague,
  KE: CalculationMethod.MuslimWorldLeague,
  MA: CalculationMethod.MuslimWorldLeague,
  TN: CalculationMethod.MuslimWorldLeague,
  LY: CalculationMethod.MuslimWorldLeague,
  DZ: CalculationMethod.MuslimWorldLeague,
  SN: CalculationMethod.MuslimWorldLeague,
  MY: CalculationMethod.MuslimWorldLeague,
  // ISNA — North America
  US: CalculationMethod.NorthAmerica,
  CA: CalculationMethod.NorthAmerica,
  MX: CalculationMethod.NorthAmerica,
  // Umm Al-Qura — Arabian Peninsula
  SA: CalculationMethod.UmmAlQura,
  AE: CalculationMethod.UmmAlQura,
  KW: CalculationMethod.UmmAlQura,
  QA: CalculationMethod.UmmAlQura,
  BH: CalculationMethod.UmmAlQura,
  OM: CalculationMethod.UmmAlQura,
  YE: CalculationMethod.UmmAlQura,
  JO: CalculationMethod.UmmAlQura,
  SY: CalculationMethod.UmmAlQura,
  IQ: CalculationMethod.UmmAlQura,
  LB: CalculationMethod.UmmAlQura,
  // Karachi — South/Central Asia
  PK: CalculationMethod.Karachi,
  IN: CalculationMethod.Karachi,
  BD: CalculationMethod.Karachi,
  AF: CalculationMethod.Karachi,
  UZ: CalculationMethod.Karachi,
  KZ: CalculationMethod.Karachi,
  TJ: CalculationMethod.Karachi,
  // Egypt
  EG: CalculationMethod.Egyptian,
  SD: CalculationMethod.Egyptian,
  // Moon Sighting Committee — Australia
  AU: CalculationMethod.MoonsightingCommittee,
  NZ: CalculationMethod.MoonsightingCommittee,
  // Singapore — Southeast Asia
  SG: CalculationMethod.Singapore,
  ID: CalculationMethod.Singapore,
  PH: CalculationMethod.Singapore,
  // Kuwait
  KY: CalculationMethod.Kuwait,
  // Turkey
  TR: CalculationMethod.Turkey,
  // Iran
  IR: CalculationMethod.Tehran,
};

export type MethodKey =
  | "MuslimWorldLeague"
  | "NorthAmerica"
  | "UmmAlQura"
  | "Karachi"
  | "Egyptian"
  | "MoonsightingCommittee"
  | "Singapore"
  | "Kuwait"
  | "Turkey"
  | "Tehran";

export const METHOD_LABELS: Record<MethodKey, string> = {
  MuslimWorldLeague: "Muslim World League",
  NorthAmerica: "ISNA (North America)",
  UmmAlQura: "Umm Al-Qura (Makkah)",
  Karachi: "Karachi",
  Egyptian: "Egyptian General Authority",
  MoonsightingCommittee: "Moon Sighting Committee",
  Singapore: "Singapore",
  Kuwait: "Kuwait",
  Turkey: "Turkey",
  Tehran: "Tehran",
};

export function getMethodForCountry(countryCode: string): MethodKey {
  const fn = COUNTRY_METHOD_MAP[countryCode.toUpperCase()];
  if (!fn) return "MuslimWorldLeague";
  const name = fn.name as MethodKey;
  // Map function names back to keys
  const nameMap: Record<string, MethodKey> = {
    MuslimWorldLeague: "MuslimWorldLeague",
    NorthAmerica: "NorthAmerica",
    UmmAlQura: "UmmAlQura",
    Karachi: "Karachi",
    Egyptian: "Egyptian",
    MoonsightingCommittee: "MoonsightingCommittee",
    Singapore: "Singapore",
    Kuwait: "Kuwait",
    Turkey: "Turkey",
    Tehran: "Tehran",
  };
  return nameMap[name] || "MuslimWorldLeague";
}

export function getCalculationParameters(methodKey: MethodKey) {
  const methods: Record<MethodKey, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
    MuslimWorldLeague: CalculationMethod.MuslimWorldLeague,
    NorthAmerica: CalculationMethod.NorthAmerica,
    UmmAlQura: CalculationMethod.UmmAlQura,
    Karachi: CalculationMethod.Karachi,
    Egyptian: CalculationMethod.Egyptian,
    MoonsightingCommittee: CalculationMethod.MoonsightingCommittee,
    Singapore: CalculationMethod.Singapore,
    Kuwait: CalculationMethod.Kuwait,
    Turkey: CalculationMethod.Turkey,
    Tehran: CalculationMethod.Tehran,
  };
  return methods[methodKey]();
}

export interface PrayerTimesResult {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export function getPrayerTimes(
  lat: number,
  lng: number,
  date: Date,
  methodKey: MethodKey,
  madhab: "Hanafi" | "Shafi"
): PrayerTimesResult {
  const coords = new Coordinates(lat, lng);
  const params = getCalculationParameters(methodKey);
  params.madhab = madhab === "Hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
  params.rounding = Rounding.Nearest;

  const times = new PrayerTimes(coords, date, params);
  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
}

export type PrayerName = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_ARABIC: Record<PrayerName, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export const PRAYER_COLORS: Record<PrayerName, { deep: string; accent: string }> = {
  fajr:    { deep: "#0f1c3f", accent: "#c9a84c" },
  sunrise: { deep: "#1a2a4a", accent: "#f7c948" },
  dhuhr:   { deep: "#1a3a5c", accent: "#f5a623" },
  asr:     { deep: "#2d4a22", accent: "#e8c170" },
  maghrib: { deep: "#3d1a2e", accent: "#e8785a" },
  isha:    { deep: "#0a0f2e", accent: "#7b68ee" },
};

export interface CurrentNextPrayer {
  current: PrayerName;
  next: PrayerName;
  nextTime: Date;
  currentStartTime: Date;
}

export function getCurrentAndNextPrayer(
  times: PrayerTimesResult,
  now: Date = new Date()
): CurrentNextPrayer {
  const order: PrayerName[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

  for (let i = 0; i < order.length; i++) {
    const prayerTime = times[order[i]];
    if (now < prayerTime) {
      // next prayer is order[i], current is order[i-1] (or isha from yesterday)
      const nextIdx = i;
      const currentIdx = i === 0 ? order.length - 1 : i - 1;
      return {
        current: order[currentIdx],
        next: order[nextIdx],
        nextTime: prayerTime,
        currentStartTime: i === 0
          ? new Date(now.getTime() - 6 * 60 * 60 * 1000) // approx prev isha
          : times[order[currentIdx]],
      };
    }
  }

  // After isha — current=isha, next=fajr (tomorrow)
  return {
    current: "isha",
    next: "fajr",
    nextTime: new Date(times.fajr.getTime() + 24 * 60 * 60 * 1000),
    currentStartTime: times.isha,
  };
}
