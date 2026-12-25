const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

export function formatArabicDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (digit) => arabicDigits[Number(digit)]);
}