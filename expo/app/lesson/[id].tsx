import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Platform, ScrollView, Share, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow, PillButton, rtlRow } from "@/components/rifqah-ui";
import { TelegramAudioCard } from "@/components/telegram-audio-card";
import { Text } from "@/components/ui/Text";
import { formatMinutesLabel } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";

export default function LessonDetailScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    lessons,
    sheikhs,
    userData,
    markLessonOpened,
    toggleSavedLesson,
    toggleListenedLesson,
    setLessonNote,
  } = useRifqahStore();

  const lesson = lessons.find((l) => l.id === id);

  useEffect(() => {
    if (lesson) markLessonOpened(lesson.id);
  }, [lesson, markLessonOpened]);

  if (!lesson) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: insets.top + 16 }}>
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text style={{ marginTop: 24, textAlign: "right", color: colors.mutedForeground }}>{strings.common.empty}</Text>
      </View>
    );
  }

  const sheikhName = sheikhs.find((s) => s.id === lesson.sheikhId)?.name ?? "";
  const isSaved = userData.savedLessonIds.includes(lesson.id);
  const isListened = userData.listenedLessonIds.includes(lesson.id);
  const note = userData.notesByLessonId[lesson.id] ?? "";
  const siblingLessons = lessons.filter((l) => l.seriesId === lesson.seriesId && l.id !== lesson.id);

  const handleShare = () => {
    const link = lesson.mediaUri || lesson.telegramUrl;
    const text = link
      ? `${lesson.title} - ${sheikhName}\n${link}`
      : `${lesson.title} - ${sheikhName}`;
    Share.share({ message: text }).catch(() => undefined);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 32,
          gap: 16,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />

        {/* Meta header */}
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: brand.paleTeal }}>
            <Text variant="caption" weight="bold" style={{ color: colors.primary, fontSize: 12 }}>
              {lesson.topic === "other" ? strings.common.other : lesson.topic}
            </Text>
          </View>
          <Text variant="title" weight="bold" style={{ textAlign: "right", color: colors.foreground }}>
            {lesson.title}
          </Text>
          <Text variant="caption" style={{ textAlign: "right", color: colors.mutedForeground }}>
            {sheikhName} • {formatMinutesLabel(lesson.durationSeconds)}
          </Text>
        </View>

        {/* Clean, honest media card (YouTube / Telegram / Audio) */}
        <TelegramAudioCard
          title={lesson.title}
          sheikhName={sheikhName}
          durationSeconds={lesson.durationSeconds}
          sourceType={lesson.sourceType}
          telegramUrl={lesson.telegramUrl}
          mediaUri={lesson.mediaUri}
          mediaFileName={lesson.mediaFileName}
        />

        {/* Compact, useful secondary actions only */}
        <View style={[rtlRow, { gap: 8 }]}>
          <View style={{ flex: 1 }}>
            <PillButton
              label={isSaved ? strings.common.saved : strings.lesson.save}
              icon="bookmark"
              tone={isSaved ? "gold" : "teal"}
              fullWidth
              onPress={() => toggleSavedLesson(lesson.id)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <PillButton
              label={isListened ? "تمت المشاهدة" : strings.lesson.listened}
              icon="check"
              tone={isListened ? "green" : "outline"}
              fullWidth
              onPress={() => toggleListenedLesson(lesson.id)}
            />
          </View>
        </View>
        <PillButton label={strings.lesson.share} icon="share" tone="outline" fullWidth onPress={handleShare} />

        {/* Auto-saved personal notes */}
        <View style={{ gap: 8 }}>
          <Text variant="subtitle" weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
            {strings.lesson.notesTitle}
          </Text>
          <TextInput
            multiline
            value={note}
            onChangeText={(text) => setLessonNote(lesson.id, text)}
            placeholder={strings.lesson.notesPlaceholder}
            placeholderTextColor={colors.mutedForeground}
            textAlign="right"
            style={{
              backgroundColor: colors.card,
              color: colors.foreground,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.card,
              paddingHorizontal: 16,
              paddingVertical: 14,
              minHeight: 108,
              fontFamily: "Tajawal_400Regular",
              fontSize: 15,
              writingDirection: "rtl",
              textAlignVertical: "top",
            }}
          />
        </View>

        {/* Other lessons in series */}
        {siblingLessons.length > 0 ? (
          <View style={{ gap: 10 }}>
            <Text variant="subtitle" weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
              {strings.lesson.otherLessons}
            </Text>
            {siblingLessons.map((item) => (
              <DotListRow
                key={item.id}
                title={item.title}
                detail={formatMinutesLabel(item.durationSeconds)}
                tone="sage"
                onPress={() => router.replace({ pathname: "/lesson/[id]", params: { id: item.id } })}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
