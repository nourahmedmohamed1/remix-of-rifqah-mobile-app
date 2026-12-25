import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow, FilterChips } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { lessonCountForSheikh } from "@/lib/content";
import { formatArabicDigits, formatMinutesLabel } from "@/lib/format-ar";
import { searchCatalog, type TopicFilter } from "@/lib/search";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

const FILTER_OPTIONS: readonly TopicFilter[] = ["الكل", "تفسير", "سيرة"];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const params = useLocalSearchParams<{ topic?: string }>();
  const { g, sheikhs, series, lessons } = useRifqahStore();

  const initialFilter: TopicFilter =
    params.topic === "تفسير" || params.topic === "سيرة" ? params.topic : "الكل";

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TopicFilter>(initialFilter);

  const results = useMemo(
    () => searchCatalog(query, filter, sheikhs, series, lessons),
    [query, filter, sheikhs, series, lessons],
  );

  const sheikhNameById = (id: string) => sheikhs.find((s) => s.id === id)?.name ?? "";
  const isEmpty = results.sheikhs.length === 0 && results.lessons.length === 0;

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 28,
          gap: 16,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text variant="title" weight="bold" className="text-right">
          {strings.search.title}
        </Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={g(strings.search.placeholderFem, strings.search.placeholderMasc)}
          placeholderTextColor={colors.mutedForeground}
          textAlign="right"
          autoFocus={!params.topic}
          style={{
            backgroundColor: colors.card,
            color: colors.foreground,
            borderColor: brand.sage,
            borderWidth: 1,
            borderRadius: 999,
            paddingHorizontal: 20,
            minHeight: 52,
            fontFamily: "Tajawal_400Regular",
            fontSize: 15,
            writingDirection: "rtl",
          }}
        />

        <FilterChips options={FILTER_OPTIONS} selected={filter} onSelect={setFilter} />

        {isEmpty ? (
          <View className="rounded-card bg-card px-4 py-8">
            <Text className="text-center text-muted-foreground">{strings.search.empty}</Text>
          </View>
        ) : (
          <View className="gap-4">
            {results.sheikhs.length > 0 ? (
              <View className="gap-2">
                <Text variant="subtitle" weight="bold" className="text-right">
                  {strings.sheikhs.title}
                </Text>
                {results.sheikhs.map((sheikh) => (
                  <DotListRow
                    key={sheikh.id}
                    title={sheikh.name}
                    detail={`${strings.sheikhs.lessonCount}: ${formatArabicDigits(lessonCountForSheikh(sheikh.id, lessons))}`}
                    tone="gold"
                    onPress={() => router.push({ pathname: "/sheikh/[id]", params: { id: sheikh.id } })}
                  />
                ))}
              </View>
            ) : null}

            {results.lessons.length > 0 ? (
              <View className="gap-2">
                <Text variant="subtitle" weight="bold" className="text-right">
                  {strings.sheikhs.lessonsTitle}
                </Text>
                {results.lessons.map((lesson) => (
                  <DotListRow
                    key={lesson.id}
                    title={lesson.title}
                    detail={`${sheikhNameById(lesson.sheikhId)} • ${formatMinutesLabel(lesson.durationSeconds)}`}
                    badge={lesson.telegramUrl ? "تليجرام" : lesson.topic === "other" ? strings.common.other : lesson.topic}
                    tone="sage"
                    onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } })}
                  />
                ))}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
