export interface CityCoordinates {
  id: string;
  nameAr: string;
  latitude: number;
  longitude: number;
  utcOffsetHours: number;
}

export const appConfig = {
  appName: "رفقة",
  applicationId: "com.rifqah.app",
  isTestBuild: true,
  defaultPrayerCity: "Cairo",
  // Add admin emails here (lowercase). Admin accounts see the dedicated Admin Dashboard and upload tools.
  adminEmails: ["nour@admin.com"] as readonly string[],
  defaultAdminAccount: {
    name: "نور",
    email: "nour@admin.com",
    password: "1234",
    gender: "woman" as const,
  },
  // Public join-request URL only. Never place a private Telegram channel link or secret here.
  womenJoinRequestUrl: "https://t.me/" as string,
  cities: [
    { id: "Cairo", nameAr: "القاهرة", latitude: 30.0444, longitude: 31.2357, utcOffsetHours: 2 },
    { id: "Alexandria", nameAr: "الإسكندرية", latitude: 31.2001, longitude: 29.9187, utcOffsetHours: 2 },
    { id: "Giza", nameAr: "الجيزة", latitude: 30.0131, longitude: 31.2089, utcOffsetHours: 2 },
    { id: "Mansoura", nameAr: "المنصورة", latitude: 31.0409, longitude: 31.3785, utcOffsetHours: 2 },
    { id: "Tanta", nameAr: "طنطا", latitude: 30.7865, longitude: 31.0004, utcOffsetHours: 2 },
    { id: "Asyut", nameAr: "أسيوط", latitude: 27.1783, longitude: 31.1859, utcOffsetHours: 2 },
  ] as readonly CityCoordinates[],
} as const;

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return appConfig.adminEmails.includes(normalized);
}
