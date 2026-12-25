import lessonData from "../assets/content/lessons.json";
import seriesData from "../assets/content/series.json";
import sheikhData from "../assets/content/sheikhs.json";

export type LessonTopic = "تفسير" | "سيرة" | "other";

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
}

export interface Profile {
  name: string;
  email: string;
  gender: "woman" | "man";
  passwordHash: string;
  childNames: string[];
  parentPinHash: string | null;
}

export interface UserData {
  followedSheikhIds: string[];
  savedLessonIds: string[];
  listenedLessonIds: string[];
  notesByLessonId: Record<string, string>;
  playbackSecondsByLessonId: Record<string, number>;
  playlists: Array<{ id: string; name: string; lessonIds: string[] }>;
  lastOpenedLessonId: string | null;
  mushafPosition: number | null;
}

export interface Reminder {
  id: string;
  type: "morning" | "evening" | "sleep" | "fasting" | "white-days" | "quran-wird";
  enabled: boolean;
  time: string | null;
  prayerAnchor: "fajr" | "asr" | null;
  offsetMinutes: number;
}

export const sheikhs = sheikhData as Sheikh[];
export const series = seriesData as Series[];
export const lessons = lessonData as Lesson[];

export function lessonCountForSheikh(sheikhId: string): number {
  return lessons.filter((lesson) => lesson.sheikhId === sheikhId).length;
}