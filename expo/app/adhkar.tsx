import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, FilterChips, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { adhkarContent, type AdhkarCategory } from "@/lib/content";
import { formatArabicDigits } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

const CATEGORY_LABELS: Record<AdhkarCategory, string> = {
  morning: strings.adhkar.titleMorning,
  evening: strings.adhkar.titleEvening,
  sleep: strings.adhkar.titleSleep,
};

export default function AdhkarScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { g } = useRifqahStore();
  const params = useLocalSearchParams<{ category?: string }>();

  const initialCategory: AdhkarCategory =
    params.category === "morning" || params.category === "sleep" ? params.category : "evening";

  const [category, setCategory] = useState<AdhkarCategory>(initialCategory);
  const [counts, setCounts] = useState<Record<string, number>>({});

  const items = adhkarContent[category];
  const completedCount = items.filter((item) => (counts[item.id] ?? 0) >= item.targetCount).length;
  const allDone = items.length > 0 && completedCount === items.length;

  const increment = (id: string, target: number) => {
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      if (current >= target) return prev;
      return { ...prev, [id]: current + 1 };
    });
  };

  const resetAll = () => {
    const next = { ...counts };
    for (const item of items) delete next[item.id];
    setCounts(next);
  };

  const selectedLabel = CATEGORY_LABELS[category];

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 32,
          gap: 16,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />

        <Text variant="title" weight="bold" className="text-right">
          {selectedLabel}
        </Text>

        <FilterChips
          options={[strings.adhkar.titleMorning, strings.adhkar.titleEvening, strings.adhkar.titleSleep]}
          selected={selectedLabel}
          onSelect={(label) => {
            if (label === strings.adhkar.titleMorning) setCategory("morning");
            else if (label === strings.adhkar.titleSleep) setCategory("sleep");
            else setCategory("evening");
          }}
        />

        {/* Progress pill */}
        <View className="flex-row-reverse items-center justify-between rounded-card bg-card px-4 py-3">
          <Text weight="medium">
            التقدم: {formatArabicDigits(completedCount)} / {formatArabicDigits(items.length)}
          </Text>
          <Pressable accessibilityRole="button" onPress={resetAll}>
            <Text variant="caption" weight="bold" style={{ color: colors.primary }}>
              {strings.adhkar.reset}
            </Text>
          </Pressable>
        </View>

        {allDone ? (
          <View className="items-center gap-2 rounded-hero px-5 py-6" style={{ backgroundColor: brand.paleTeal }}>
            <Text variant="subtitle" weight="bold" className="text-center" style={{ color: colors.primary }}>
              {g(strings.adhkar.doneFem, strings.adhkar.doneMasc)}
            </Text>
            <PillButton label={strings.adhkar.reset} tone="green" onPress={resetAll} />
          </View>
        ) : null}

        <View className="gap-3">
          {items.map((item) => {
            const current = counts[item.id] ?? 0;
            const done = current >= item.targetCount;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => increment(item.id, item.targetCount)}
                className="gap-3 rounded-hero px-5 py-5 active:opacity-90"
                style={{ backgroundColor: done ? brand.paleTeal : colors.card }}
              >
                <Text className="text-right text-[18px] leading-[30px]" style={{ color: colors.foreground }}>
                  {item.text}
                </Text>
                <Text variant="caption" className="text-right text-muted-foreground">
                  {item.note}
                </Text>
                <View className="flex-row-reverse items-center justify-between pt-1">
                  <View
                    className="rounded-full px-4 py-1.5"
                    style={{ backgroundColor: done ? colors.primary : brand.paleYellow }}
                  >
                    <Text
                      variant="caption"
                      weight="bold"
                      style={{ color: done ? "#FFFFFF" : colors.foreground }}
                    >
                      {formatArabicDigits(current)} / {formatArabicDigits(item.targetCount)}
                    </Text>
                  </View>
                  <Text variant="caption" className="text-muted-foreground">
                    {done ? "✓ تم" : g("اضغطي للعد", "اضغط للعد")}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
