import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow, FilterChips, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { lessonCountForSeries } from "@/lib/content";
import { formatArabicDigits, formatMinutesLabel } from "@/lib/format-ar";
import type { TopicFilter } from "@/lib/search";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useThemeColors } from "@/lib/theme";

const FILTER_OPTIONS: readonly TopicFilter[] = ["الكل", "تفسير", "سيرة"];

export default function SheikhDetailScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sheikhs, series, lessons, userData, toggleFollowSheikh } = useRifqahStore();
  const [filter, setFilter] = useState<TopicFilter>("الكل");

  const sheikh = sheikhs.find((s) => s.id === id);
  const isFollowed = sheikh ? userData.followedSheikhIds.includes(sheikh.id) : false;

  const sheikhSeries = useMemo(
    () =>
      series.filter(
        (item) => item.sheikhId === id && (filter === "الكل" || item.topic === filter),
      ),
    [series, id, filter],
  );

  const sheikhLessons = useMemo(
    () =>
      lessons.filter(
        (item) => item.sheikhId === id && (filter === "الكل" || item.topic === filter),
      ),
    [lessons, id, filter],
  );

  if (!sheikh) {
    return (
      <View className="flex-1 bg-background px-5" style={{ paddingTop: insets.top + 16 }}>
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text className="mt-6 text-right text-muted-foreground">{strings.common.empty}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 28,
          gap: 16,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />

        <View className="gap-3 rounded-hero px-5 py-6" style={{ backgroundColor: colors.primary }}>
          <Text variant="title" weight="bold" className="text-right" style={{ color: "#FFFFFF" }}>
            {sheikh.name}
          </Text>
          <Text className="text-right" style={{ color: "rgba(255,255,255,0.84)" }}>
            {strings.sheikhs.lessonCount}: {formatArabicDigits(sheikhLessons.length)}
          </Text>
          <View className="mt-1 items-end">
            <PillButton
              label={isFollowed ? "إلغاء المتابعة" : strings.sheikhs.followFem}
              tone={isFollowed ? "teal" : "gold"}
              onPress={() => toggleFollowSheikh(sheikh.id)}
            />
          </View>
        </View>

        <FilterChips options={FILTER_OPTIONS} selected={filter} onSelect={setFilter} />

        {sheikhSeries.length > 0 ? (
          <View className="gap-2.5">
            <Text variant="subtitle" weight="bold" className="text-right">
              {strings.sheikhs.seriesTitle}
            </Text>
            {sheikhSeries.map((item) => (
              <DotListRow
                key={item.id}
                title={item.title}
                detail={`${strings.sheikhs.lessonCount}: ${formatArabicDigits(lessonCountForSeries(item.id, lessons))}`}
                badge={item.topic === "other" ? strings.common.other : item.topic}
                tone="gold"
              />
            ))}
          </View>
        ) : null}

        <View className="gap-2.5">
          <Text variant="subtitle" weight="bold" className="text-right">
            {strings.sheikhs.lessonsTitle}
          </Text>
          {sheikhLessons.length === 0 ? (
            <View className="rounded-card bg-card px-4 py-6">
              <Text className="text-center text-muted-foreground">{strings.search.empty}</Text>
            </View>
          ) : (
            sheikhLessons.map((lesson) => (
              <DotListRow
                key={lesson.id}
                title={lesson.title}
                detail={`${lesson.topic === "other" ? strings.common.other : lesson.topic} • ${formatMinutesLabel(lesson.durationSeconds)}`}
                badge={lesson.telegramUrl ? "تليجرام" : undefined}
                tone="sage"
                onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
