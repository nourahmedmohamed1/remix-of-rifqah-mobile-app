import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RifqahIcon, type RifqahIconName } from "@/components/rifqah-icons";
import { BackButton, FormField, PillButton, rtlRow } from "@/components/rifqah-ui";
import { TelegramAudioCard } from "@/components/telegram-audio-card";
import { Text } from "@/components/ui/Text";
import type { LessonSourceType, LessonTopic } from "@/lib/content";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";
import { isHttpUrl, parseYouTubeUrl } from "@/lib/youtube";

const SOURCE_TABS: Array<{ key: "telegram" | "audio" | "video"; label: string; icon: RifqahIconName }> = [
  { key: "telegram", label: strings.admin.sourceTelegram, icon: "telegram" },
  { key: "audio", label: strings.admin.sourceAudio, icon: "mic" },
  { key: "video", label: strings.admin.sourceVideo, icon: "video" },
];

export default function AdminUploadScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const params = useLocalSearchParams<{ source?: string }>();
  const { addLesson } = useRifqahStore();

  const initialSource: LessonSourceType =
    params.source === "audio" || params.source === "video" ? params.source : "telegram";

  const [sourceType, setSourceType] = useState<LessonSourceType>(initialSource);
  const [sheikhName, setSheikhName] = useState("");
  const [seriesTitle, setSeriesTitle] = useState("");
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState<LessonTopic>("تفسير");
  const [telegramUrl, setTelegramUrl] = useState("");
  const [mediaInput, setMediaInput] = useState("");
  const [error, setError] = useState("");

  const handlePublish = () => {
    if (!sheikhName.trim() || !seriesTitle.trim() || !title.trim()) {
      setError("يرجى تعبئة اسم الشيخ والسلسلة وعنوان الدرس.");
      return;
    }
    if (sourceType === "telegram" && !telegramUrl.trim()) {
      setError("يرجى لصق رابط الدرس العام على تليجرام.");
      return;
    }
    if (sourceType === "video" && !mediaInput.trim()) {
      setError("يرجى لصق رابط حلقة يوتيوب أو رابط الفيديو.");
      return;
    }

    const yt = sourceType === "video" ? parseYouTubeUrl(mediaInput) : null;
    const isUrl = isHttpUrl(mediaInput);

    setError("");
    const created = addLesson({
      sheikhName,
      seriesTitle,
      title,
      topic,
      sourceType,
      telegramUrl: sourceType === "telegram" ? telegramUrl.trim() : null,
      mediaUri: sourceType !== "telegram" && isUrl ? (yt?.watchUrl ?? mediaInput.trim()) : null,
      mediaFileName: sourceType !== "telegram" && !isUrl ? mediaInput.trim() || null : null,
      durationSeconds: 0,
    });

    Alert.alert("تم نشر الدرس", "ظهر الدرس الآن في البحث وصفحة الشيخ ولوحة المشرف.", [
      { text: "العودة للوحة المشرف", onPress: () => router.replace("/admin") },
      { text: "عرض الدرس", onPress: () => router.replace({ pathname: "/lesson/[id]", params: { id: created.id } }) },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 36,
          gap: 16,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />

        <View style={{ alignItems: "flex-end", gap: 4 }}>
          <View
            style={[
              rtlRow,
              {
                alignItems: "center",
                gap: 5,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 4,
                backgroundColor: brand.paleYellow,
              },
            ]}
          >
            <RifqahIcon name="shield" size={13} color="#8F6E00" strokeWidth={2.2} />
            <Text variant="caption" weight="bold" style={{ color: "#8F6E00", fontSize: 12 }}>
              لوحة المشرف • رفع درس
            </Text>
          </View>
          <Text variant="title" weight="bold" style={{ textAlign: "right", color: colors.foreground, marginTop: 4 }}>
            {strings.admin.title}
          </Text>
          <Text style={{ textAlign: "right", color: colors.mutedForeground }}>{strings.admin.subtitle}</Text>
        </View>

        {/* Source method tabs */}
        <View
          style={[
            rtlRow,
            {
              gap: 6,
              borderRadius: radius.card,
              backgroundColor: colors.card,
              padding: 6,
              borderWidth: 1,
              borderColor: colors.border,
            },
          ]}
        >
          {SOURCE_TABS.map((item) => {
            const active = sourceType === item.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                onPress={() => {
                  setSourceType(item.key);
                  setError("");
                }}
                style={[
                  rtlRow,
                  {
                    flex: 1,
                    minHeight: 44,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    borderRadius: 16,
                    backgroundColor: active ? colors.primary : "transparent",
                  },
                ]}
              >
                <RifqahIcon name={item.icon} size={16} color={active ? "#FFFFFF" : colors.foreground} strokeWidth={2.2} />
                <Text variant="caption" weight="bold" style={{ color: active ? "#FFFFFF" : colors.foreground }}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Hint box */}
        <View style={{ borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: brand.paleTeal }}>
          <Text variant="caption" style={{ textAlign: "right", lineHeight: 20, color: colors.foreground }}>
            {sourceType === "video"
              ? "الصقي رابط حلقة يوتيوب (مثل https://youtu.be/...) لتظهر صورة الحلقة وزر مشاهدتها مباشرة بدون أزرار إضافية."
              : sourceType === "telegram"
                ? "الصقي رابط منشور عام من قناة تليجرام (مثل https://t.me/channel_name/123) لتظهر بطاقة الدرس وزر فتحه مباشرة في تليجرام."
                : "أدخلي رابط ملف صوتي مباشر (http/https) أو اسم الملف الصوتي التجريبي لحفظه داخل المكتبة."}
          </Text>
        </View>

        {/* Form card */}
        <View
          style={{
            gap: 14,
            borderRadius: radius.hero,
            backgroundColor: colors.card,
            padding: 20,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <FormField
            label={strings.admin.sheikhName}
            value={sheikhName}
            onChangeText={setSheikhName}
            placeholder="مثال: [اسم الشيخ]"
          />
          <FormField
            label={strings.admin.seriesTitle}
            value={seriesTitle}
            onChangeText={setSeriesTitle}
            placeholder="مثال: [اسم السلسلة]"
          />
          <FormField
            label={strings.admin.lessonTitle}
            value={title}
            onChangeText={setTitle}
            placeholder="مثال: [عنوان الدرس]"
          />

          <View style={{ gap: 8 }}>
            <Text weight="bold" style={{ textAlign: "right", fontSize: 14, color: colors.foreground }}>
              {strings.admin.topic}
            </Text>
            <View style={[rtlRow, { gap: 8 }]}>
              {(["تفسير", "سيرة", "other"] as const).map((t) => {
                const active = topic === t;
                return (
                  <Pressable
                    key={t}
                    accessibilityRole="button"
                    onPress={() => setTopic(t)}
                    style={{
                      flex: 1,
                      minHeight: 42,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 999,
                      backgroundColor: active ? colors.primary : brand.paleTeal,
                    }}
                  >
                    <Text variant="caption" weight="bold" style={{ color: active ? "#FFFFFF" : colors.foreground }}>
                      {t === "other" ? strings.common.other : t}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {sourceType === "telegram" ? (
            <FormField
              label={strings.admin.telegramUrl}
              value={telegramUrl}
              onChangeText={setTelegramUrl}
              placeholder="https://t.me/channel_name/123"
              autoCapitalize="none"
              autoCorrect={false}
            />
          ) : (
            <FormField
              label={sourceType === "video" ? "رابط فيديو يوتيوب (أو رابط فيديو)" : "رابط الصوت أو اسم الملف"}
              value={mediaInput}
              onChangeText={setMediaInput}
              placeholder={
                sourceType === "video"
                  ? "https://youtu.be/VIDEO_ID"
                  : "https://example.com/audio.mp3"
              }
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}

          {error ? (
            <Text variant="caption" style={{ textAlign: "right", color: colors.destructive }}>
              {error}
            </Text>
          ) : null}

          <PillButton label={strings.admin.publish} icon="upload" tone="gold" fullWidth onPress={handlePublish} />
        </View>

        {/* Live preview matching exactly what users see */}
        <View style={{ gap: 8 }}>
          <Text variant="caption" weight="bold" style={{ textAlign: "right", color: colors.mutedForeground }}>
            {strings.admin.previewLabel}
          </Text>
          <TelegramAudioCard
            title={title.trim() || "[عنوان الدرس]"}
            sheikhName={sheikhName.trim() || "[اسم الشيخ]"}
            durationSeconds={0}
            sourceType={sourceType}
            telegramUrl={sourceType === "telegram" ? telegramUrl || null : null}
            mediaUri={sourceType !== "telegram" && isHttpUrl(mediaInput) ? mediaInput : null}
            mediaFileName={sourceType !== "telegram" && !isHttpUrl(mediaInput) ? mediaInput || null : null}
            compact
          />
        </View>
      </ScrollView>
    </View>
  );
}
