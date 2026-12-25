import { router } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { formatMinutesLabel } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { lessons, sheikhs, userData } = useRifqahStore();
  const savedLessons = lessons.filter((l) => userData.savedLessonIds.includes(l.id));
  const sheikhNameById = (id: string) => sheikhs.find((s) => s.id === id)?.name ?? "";

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 28,
          gap: 14,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text variant="title" weight="bold" className="text-right">
          {strings.account.savedLessons}
        </Text>
        {savedLessons.length === 0 ? (
          <View className="rounded-card bg-card px-4 py-8">
            <Text className="text-center text-muted-foreground">{strings.common.empty}</Text>
          </View>
        ) : (
          savedLessons.map((lesson) => (
            <DotListRow
              key={lesson.id}
              title={lesson.title}
              detail={`${sheikhNameById(lesson.sheikhId)} • ${formatMinutesLabel(lesson.durationSeconds)}`}
              tone="gold"
              onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } })}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
