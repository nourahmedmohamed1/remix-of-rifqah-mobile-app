export interface HijriDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
}

export const hijriMonthNamesAr = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
] as const;

const ARABIC_WEEKDAYS = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
] as const;

const ARABIC_GREGORIAN_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

function fallbackGregorianToHijri(adjusted: Date): HijriDate {
  const y = adjusted.getFullYear();
  const m = adjusted.getMonth() + 1;
  const d = adjusted.getDate();

  let jd: number;
  if (y > 1582 || (y === 1582 && m > 10) || (y === 1582 && m === 10 && d > 14)) {
    jd =
      Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
      Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
      Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
      d -
      32075;
  } else {
    jd =
      367 * y -
      Math.floor((7 * (y + 5001 + Math.floor((m - 9) / 7))) / 4) +
      Math.floor((275 * m) / 9) +
      d +
      1729777;
  }

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  return { year, month, day };
}

/**
 * Converts a Gregorian Date to Hijri using the official Umm al-Qura calendar via Intl
 * when supported by the runtime (Node / modern Android Hermes / browsers), with a safe fallback.
 */
export function gregorianToHijri(date: Date, offsetDays = 0): HijriDate {
  const adjusted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offsetDays);
  try {
    if (typeof Intl !== "undefined" && typeof Intl.DateTimeFormat === "function") {
      const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
      }).formatToParts(adjusted);
      const day = Number(parts.find((p) => p.type === "day")?.value);
      const month = Number(parts.find((p) => p.type === "month")?.value);
      const year = Number(parts.find((p) => p.type === "year")?.value);
      if (year >= 1400 && month >= 1 && month <= 12 && day >= 1 && day <= 30) {
        return { year, month, day };
      }
    }
  } catch {
    // Fall through to tabular calculation
  }
  return fallbackGregorianToHijri(adjusted);
}

export function formatHijriAr(hijri: HijriDate): string {
  const name = hijriMonthNamesAr[Math.max(0, Math.min(11, hijri.month - 1))];
  return `${hijri.day} ${name} ${hijri.year} هـ`;
}

export function formatGregorianAr(date: Date): string {
  const weekday = ARABIC_WEEKDAYS[date.getDay()];
  const month = ARABIC_GREGORIAN_MONTHS[date.getMonth()];
  return `${weekday} ${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function formatShortDateAr(date: Date): string {
  const weekday = ARABIC_WEEKDAYS[date.getDay()];
  const month = ARABIC_GREGORIAN_MONTHS[date.getMonth()];
  return `${weekday} ${date.getDate()} ${month}`;
}

export interface UpcomingReminderDate {
  date: Date;
  targetDate: Date;
  reason: "fasting-mon-thu" | "white-days";
  labelAr: string;
}

/**
 * Generates evening-before reminders for the next `daysAhead` days:
 * - Monday/Thursday fasting: triggered on Sunday and Wednesday evenings.
 * - White Days (13, 14, 15 Hijri): triggered on the evening of 12, 13, 14 Hijri.
 */
export function getUpcomingFastingReminderDates(
  startDate: Date,
  daysAhead = 30,
  hijriOffsetDays = 0,
): UpcomingReminderDate[] {
  const results: UpcomingReminderDate[] = [];
  for (let i = 0; i < daysAhead; i++) {
    const evening = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    const tomorrow = new Date(evening.getFullYear(), evening.getMonth(), evening.getDate() + 1);
    const weekday = tomorrow.getDay(); // 0=Sun, 1=Mon, 4=Thu

    if (weekday === 1) {
      results.push({
        date: evening,
        targetDate: tomorrow,
        reason: "fasting-mon-thu",
        labelAr: `صيام الاثنين • ${formatShortDateAr(tomorrow)}`,
      });
    } else if (weekday === 4) {
      results.push({
        date: evening,
        targetDate: tomorrow,
        reason: "fasting-mon-thu",
        labelAr: `صيام الخميس • ${formatShortDateAr(tomorrow)}`,
      });
    }

    const tomorrowHijri = gregorianToHijri(tomorrow, hijriOffsetDays);
    if (tomorrowHijri.day === 13 || tomorrowHijri.day === 14 || tomorrowHijri.day === 15) {
      const monthName = hijriMonthNamesAr[Math.max(0, Math.min(11, tomorrowHijri.month - 1))];
      results.push({
        date: evening,
        targetDate: tomorrow,
        reason: "white-days",
        labelAr: `الأيام البيض (${tomorrowHijri.day} ${monthName}) • ${formatShortDateAr(tomorrow)}`,
      });
    }
  }
  return results;
}
