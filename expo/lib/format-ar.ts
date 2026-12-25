const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

export function formatArabicDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (digit) => arabicDigits[Number(digit)]);
}

export function formatDurationAr(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hours > 0) {
    return `${formatArabicDigits(hours)}:${formatArabicDigits(pad(minutes))}:${formatArabicDigits(pad(seconds))}`;
  }
  return `${formatArabicDigits(pad(minutes))}:${formatArabicDigits(pad(seconds))}`;
}

export function formatMinutesLabel(totalSeconds: number): string {
  if (totalSeconds <= 0) return "مدة غير محددة";
  const mins = Math.max(1, Math.round(totalSeconds / 60));
  return `${formatArabicDigits(mins)} دقيقة`;
}

export function formatClockAr(time24: string): string {
  const [hRaw, mRaw] = time24.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (Number.isNaN(h) || Number.isNaN(m)) return formatArabicDigits(time24);
  const suffix = h >= 12 ? "م" : "ص";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${formatArabicDigits(h12)}:${formatArabicDigits(String(m).padStart(2, "0"))} ${suffix}`;
}
