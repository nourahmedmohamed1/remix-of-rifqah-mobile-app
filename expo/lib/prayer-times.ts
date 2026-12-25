import type { CityCoordinates } from "./app-config";

export interface DailyPrayerTimes {
  fajr: string; // HH:MM
  dhuhr: string; // HH:MM
  asr: string; // HH:MM
  maghrib: string; // HH:MM
  isha: string; // HH:MM
  fajrMinutes: number;
  dhuhrMinutes: number;
  asrMinutes: number;
  maghribMinutes: number;
  ishaMinutes: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function toJulianDay(date: Date): number {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const y = month <= 2 ? year - 1 : year;
  const m = month <= 2 ? month + 12 : month;
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function fixAngle(angle: number): number {
  return angle - 360 * Math.floor(angle / 360);
}

function fixHours(hours: number): number {
  return hours - 24 * Math.floor(hours / 24);
}

function formatMinutes(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const mm = String(wrapped % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Offline prayer time calculation using the Egyptian General Authority of Survey parameters
 * (Fajr angle 19.5°, Isha angle 17.5°, Shafi'i Asr shadow factor 1).
 */
export function calculateEgyptianPrayerTimes(date: Date, city: CityCoordinates): DailyPrayerTimes {
  const jd = toJulianDay(date);
  const d = jd - 2451545.0;

  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.020 * Math.sin(2 * g * DEG_TO_RAD));
  const e = 23.439 - 0.00000036 * d;

  const ra = (Math.atan2(Math.cos(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD), Math.cos(l * DEG_TO_RAD)) * RAD_TO_DEG) / 15;
  const eqT = q / 15 - fixHours(ra);
  const decl = Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD)) * RAD_TO_DEG;

  const noon = fixHours(12 + city.utcOffsetHours - city.longitude / 15 - eqT);

  const hourAngleFor = (altitudeDeg: number) => {
    const lat = city.latitude * DEG_TO_RAD;
    const dec = decl * DEG_TO_RAD;
    const alt = altitudeDeg * DEG_TO_RAD;
    const cosH = (Math.sin(alt) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
    const clamped = Math.max(-1, Math.min(1, cosH));
    return (Math.acos(clamped) * RAD_TO_DEG) / 15;
  };

  // Egyptian General Authority of Survey angles
  const fajrHours = noon - hourAngleFor(-19.5);
  const dhuhrHours = noon + 1 / 60;
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(city.latitude - decl) * DEG_TO_RAD))) * RAD_TO_DEG;
  const asrHours = noon + hourAngleFor(asrAlt);
  const maghribHours = noon + hourAngleFor(-0.833);
  const ishaHours = noon + hourAngleFor(-17.5);

  const fajrMinutes = Math.round(fixHours(fajrHours) * 60);
  const dhuhrMinutes = Math.round(fixHours(dhuhrHours) * 60);
  const asrMinutes = Math.round(fixHours(asrHours) * 60);
  const maghribMinutes = Math.round(fixHours(maghribHours) * 60);
  const ishaMinutes = Math.round(fixHours(ishaHours) * 60);

  return {
    fajr: formatMinutes(fajrMinutes),
    dhuhr: formatMinutes(dhuhrMinutes),
    asr: formatMinutes(asrMinutes),
    maghrib: formatMinutes(maghribMinutes),
    isha: formatMinutes(ishaMinutes),
    fajrMinutes,
    dhuhrMinutes,
    asrMinutes,
    maghribMinutes,
    ishaMinutes,
  };
}

export function isMorningAdhkarWindow(now: Date, city: CityCoordinates): boolean {
  const times = calculateEgyptianPrayerTimes(now, city);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return currentMinutes >= times.fajrMinutes && currentMinutes < times.asrMinutes;
}
