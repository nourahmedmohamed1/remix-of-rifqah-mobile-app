import adhkarData from "../assets/content/adhkar.json";
import kidsData from "../assets/content/kids.json";
import lessonData from "../assets/content/lessons.json";
import seriesData from "../assets/content/series.json";
import sheikhData from "../assets/content/sheikhs.json";

export type LessonTopic = "تفسير" | "سيرة" | "other";
export type LessonSourceType = "telegram" | "audio" | "video" | "placeholder";

export interface Sheikh {
  id: string;
  name: string;
}

export interface Series {
  id: string;
  sheikhId: string;
  title: string;
  topic: LessonTopic;
}

export interface Lesson {
  id: string;
  sheikhId: string;
  seriesId: string;
  title: string;
  topic: LessonTopic;
  durationSeconds: number;
  telegramUrl: string | null;
  audioAsset: string | null;
  createdAt: string | null;
  sourceType?: LessonSourceType;
  mediaUri?: string | null;
  mediaFileName?: string | null;
}

export interface Profile {
  name: string;
  email: string;
  gender: "woman" | "man";
  passwordHash: string;
  childNames: string[];
  parentPinHash: string | null;
  isAdmin?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  lessonIds: string[];
}

export interface UserData {
  followedSheikhIds: string[];
  savedLessonIds: string[];
  listenedLessonIds: string[];
  notesByLessonId: Record<string, string>;
  playbackSecondsByLessonId: Record<string, number>;
  playlists: Playlist[];
  lastOpenedLessonId: string | null;
  mushafPosition: number | null;
}

export type ReminderType = "morning" | "evening" | "sleep" | "fasting" | "white-days" | "quran-wird";

export interface Reminder {
  id: string;
  type: ReminderType;
  enabled: boolean;
  time: string | null;
  prayerAnchor: "fajr" | "asr" | null;
  offsetMinutes: number;
}

export interface DhikrItem {
  id: string;
  text: string;
  note: string;
  targetCount: number;
}

export type AdhkarCategory = "morning" | "evening" | "sleep";

export interface KidsAudioItem {
  id: string;
  title: string;
  durationSeconds: number;
  summary: string;
}

export type KidsCategory = "stories" | "quran" | "adhkar" | "manners";

export const sheikhs = sheikhData as Sheikh[];
export const series = seriesData as Series[];
export const lessons = lessonData as Lesson[];
export const adhkarContent = adhkarData as Record<AdhkarCategory, DhikrItem[]>;
export const kidsContent = kidsData as Record<KidsCategory, KidsAudioItem[]>;

export function lessonCountForSheikh(sheikhId: string, list: Lesson[] = lessons): number {
  return list.filter((lesson) => lesson.sheikhId === sheikhId).length;
}

export function lessonCountForSeries(seriesId: string, list: Lesson[] = lessons): number {
  return list.filter((lesson) => lesson.seriesId === seriesId).length;
}

export const defaultReminders: Reminder[] = [
  { id: "rem-morning", type: "morning", enabled: true, time: null, prayerAnchor: "fajr", offsetMinutes: 15 },
  { id: "rem-evening", type: "evening", enabled: true, time: null, prayerAnchor: "asr", offsetMinutes: 15 },
  { id: "rem-sleep", type: "sleep", enabled: false, time: "22:30", prayerAnchor: null, offsetMinutes: 0 },
  { id: "rem-fasting", type: "fasting", enabled: true, time: "20:00", prayerAnchor: null, offsetMinutes: 0 },
  { id: "rem-white-days", type: "white-days", enabled: true, time: "20:30", prayerAnchor: null, offsetMinutes: 0 },
  { id: "rem-quran-wird", type: "quran-wird", enabled: false, time: "19:00", prayerAnchor: null, offsetMinutes: 0 },
];

export const emptyUserData: UserData = {
  followedSheikhIds: [],
  savedLessonIds: [],
  listenedLessonIds: [],
  notesByLessonId: {},
  playbackSecondsByLessonId: {},
  playlists: [],
  lastOpenedLessonId: null,
  mushafPosition: 1,
};
