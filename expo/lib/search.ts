import type { Lesson, LessonTopic, Series, Sheikh } from "./content";

export function normalizeArabic(input: string): string {
  return input
    // Remove tashkeel and Quranic diacritics
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    // Remove tatweel
    .replace(/\u0640/g, "")
    // Normalize alif variants
    .replace(/[أإآٱ]/g, "ا")
    // Normalize ta marbuta and alif maqsura
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export type TopicFilter = "الكل" | LessonTopic;

export interface SearchResult {
  sheikhs: Sheikh[];
  lessons: Lesson[];
}

export function searchCatalog(
  query: string,
  filter: TopicFilter,
  allSheikhs: Sheikh[],
  allSeries: Series[],
  allLessons: Lesson[],
): SearchResult {
  const q = normalizeArabic(query);
  const sheikhById = new Map(allSheikhs.map((s) => [s.id, s]));
  const seriesById = new Map(allSeries.map((s) => [s.id, s]));

  const matchingSheikhs = allSheikhs.filter((sheikh) => {
    if (filter !== "الكل") {
      const hasTopicLesson = allLessons.some((l) => l.sheikhId === sheikh.id && l.topic === filter);
      if (!hasTopicLesson) return false;
    }
    if (!q) return true;
    return normalizeArabic(sheikh.name).includes(q);
  });

  const matchingLessons = allLessons.filter((lesson) => {
    if (filter !== "الكل" && lesson.topic !== filter) return false;
    if (!q) return true;
    const sheikhName = sheikhById.get(lesson.sheikhId)?.name ?? "";
    const seriesTitle = seriesById.get(lesson.seriesId)?.title ?? "";
    const haystack = normalizeArabic(`${lesson.title} ${sheikhName} ${seriesTitle} ${lesson.topic}`);
    return haystack.includes(q);
  });

  return { sheikhs: matchingSheikhs, lessons: matchingLessons };
}
