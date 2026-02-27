// Hijri date utilities via adhan's internal Gregorian→Hijri conversion
// adhan doesn't export HijriCalendar directly, so we implement a lightweight version

export interface HijriDate {
  year: number;
  month: number; // 1-indexed
  day: number;
}

// Gregorian to Julian Day Number
function gregorianToJD(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

// Julian Day Number to Hijri
function jdToHijri(jd: number): HijriDate {
  const z = Math.floor(jd) - 1948438 + 10632;
  const n = Math.floor((z - 1) / 10631);
  const remaining = z - 10631 * n + 354;
  const j =
    Math.floor((10985 - remaining) / 5316) *
      Math.floor((50 * remaining) / 17719) +
    Math.floor(remaining / 5670) *
      Math.floor((43 * remaining) / 15238);
  const remaining2 =
    remaining -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * remaining2) / 709);
  const day = remaining2 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  return { year, month, day };
}

export function toHijri(date: Date): HijriDate {
  const jd = gregorianToJD(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
  return jdToHijri(jd);
}

export const HIJRI_MONTH_NAMES = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

export const HIJRI_MONTH_NAMES_AR = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الثاني",
  "جمادى الأولى",
  "جمادى الثانية",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];

export function isRamadan(date: Date): boolean {
  return toHijri(date).month === 9;
}

export function formatHijri(hijri: HijriDate, lang: "en" | "ar" = "en"): string {
  const monthName =
    lang === "ar"
      ? HIJRI_MONTH_NAMES_AR[hijri.month - 1]
      : HIJRI_MONTH_NAMES[hijri.month - 1];
  return `${hijri.day} ${monthName} ${hijri.year} AH`;
}
