import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, FilterChips, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { formatArabicDigits } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

const JUZ_START_PAGES = Array.from({ length: 30 }, (_, i) => i * 20 + 1);

export default function MushafScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { userData, setMushafPosition } = useRifqahStore();

  const [tab, setTab] = useState<"السور" | "الأجزاء">("السور");
  const [page, setPage] = useState(userData.mushafPosition ?? 1);

  const handleSave = () => {
    setMushafPosition(page);
    Alert.alert(strings.mushaf.title, strings.mushaf.savedToast);
  };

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

        <View className="flex-row-reverse items-center justify-between">
          <Text variant="title" weight="bold">
            {strings.mushaf.title}
          </Text>
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: brand.paleYellow }}>
            <Text variant="caption" weight="bold" style={{ color: colors.foreground }}>
              صفحة {formatArabicDigits(page)}
            </Text>
          </View>
        </View>

        <FilterChips options={[strings.mushaf.surahs, strings.mushaf.juz]} selected={tab} onSelect={setTab} />

        {/* Placeholder Mushaf page canvas */}
        <View
          className="min-h-[320px] items-center justify-center gap-3 rounded-hero border px-6 py-10"
          style={{ backgroundColor: colors.card, borderColor: brand.sage }}
        >
          <Text variant="subtitle" weight="bold" className="text-center" style={{ color: colors.primary }}>
            {strings.mushaf.placeholder}
          </Text>
          <Text className="text-center text-muted-foreground">
            {tab === "السور"
              ? `عرض الصفحة رقم ${formatArabicDigits(page)} من ٦٠٤`
              : `الانتقال حسب الأجزاء — الصفحة ${formatArabicDigits(page)}`}
          </Text>
          <Text variant="caption" className="text-center text-muted-foreground">
            تُحمّل صور المصحف تلقائيًا عند إضافتها في مجلد assets/mushaf.
          </Text>
        </View>

        {/* Page navigation */}
        <View className="flex-row-reverse gap-3">
          <View className="flex-1">
            <PillButton
              label={strings.mushaf.prev}
              tone="teal"
              fullWidth
              disabled={page <= 1}
              onPress={() => setPage((p) => Math.max(1, p - 1))}
            />
          </View>
          <View className="flex-1">
            <PillButton
              label={strings.mushaf.next}
              tone="teal"
              fullWidth
              disabled={page >= 604}
              onPress={() => setPage((p) => Math.min(604, p + 1))}
            />
          </View>
        </View>

        <PillButton label={strings.mushaf.savePosition} tone="gold" fullWidth onPress={handleSave} />

        {tab === "الأجزاء" ? (
          <View className="flex-row-reverse flex-wrap gap-2">
            {JUZ_START_PAGES.map((startPage, idx) => (
              <PillButton
                key={startPage}
                label={`جزء ${formatArabicDigits(idx + 1)}`}
                tone={page >= startPage && page < startPage + 20 ? "green" : "outline"}
                onPress={() => setPage(startPage)}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
