import { useMemo } from "react";
import { Image, Linking, Pressable, View } from "react-native";

import { RifqahIcon } from "@/components/rifqah-icons";
import { PillButton, rtlRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { formatMinutesLabel } from "@/lib/format-ar";
import { parseTelegramUrl } from "@/lib/telegram";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";
import { isHttpUrl, parseYouTubeUrl } from "@/lib/youtube";

interface LessonMediaCardProps {
  title: string;
  sheikhName: string;
  durationSeconds: number;
  sourceType?: "telegram" | "audio" | "video" | "placeholder";
  telegramUrl?: string | null;
  mediaUri?: string | null;
  mediaFileName?: string | null;
  compact?: boolean;
}

export function TelegramAudioCard({
  title,
  sheikhName,
  durationSeconds,
  sourceType,
  telegramUrl,
  mediaUri,
  mediaFileName,
  compact = false,
}: LessonMediaCardProps) {
  const colors = useThemeColors();
  const brand = useBrandColors();

  const candidateVideoUrl = mediaUri || (sourceType === "video" ? telegramUrl : null);
  const youtube = useMemo(() => parseYouTubeUrl(candidateVideoUrl), [candidateVideoUrl]);
  const telegram = useMemo(
    () => (youtube ? null : parseTelegramUrl(telegramUrl)),
    [youtube, telegramUrl],
  );

  // 1) YouTube / Video lesson card
  if (youtube || sourceType === "video") {
    const openUrl = youtube?.watchUrl ?? (isHttpUrl(candidateVideoUrl) ? candidateVideoUrl!.trim() : null);
    return (
      <View
        style={{
          overflow: "hidden",
          borderRadius: radius.hero,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <Pressable
          accessibilityRole="button"
          disabled={!openUrl}
          onPress={() => {
            if (openUrl) Linking.openURL(openUrl).catch(() => undefined);
          }}
          style={{
            height: compact ? 156 : 196,
            backgroundColor: "#1E2E28",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {youtube ? (
            <Image
              source={{ uri: youtube.thumbnailUrl }}
              resizeMode="cover"
              style={{ position: "absolute", width: "100%", height: "100%" }}
            />
          ) : null}
          <View
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              backgroundColor: youtube ? "rgba(0,0,0,0.28)" : "rgba(44,89,80,0.92)",
            }}
          />
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 29,
              backgroundColor: youtube ? "#FF0000" : brand.gold,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <RifqahIcon name="play" size={24} color={youtube ? "#FFFFFF" : brand.goldInk} />
          </View>
          {!youtube && (
            <Text
              variant="caption"
              style={{ color: "rgba(255,255,255,0.88)", marginTop: 10 }}
            >
              {mediaFileName || "فيديو الدرس"}
            </Text>
          )}
        </Pressable>

        <View style={{ padding: 16, gap: 10 }}>
          <View style={[rtlRow, { alignItems: "center", justifyContent: "space-between" }]}>
            <View
              style={[
                rtlRow,
                {
                  alignItems: "center",
                  gap: 6,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  backgroundColor: youtube ? "#FEE2E2" : brand.paleCoral,
                },
              ]}
            >
              <RifqahIcon name="video" size={13} color={youtube ? "#B91C1C" : "#B54846"} strokeWidth={2.2} />
              <Text variant="caption" weight="bold" style={{ color: youtube ? "#B91C1C" : "#B54846", fontSize: 12 }}>
                {youtube ? "حلقة يوتيوب" : "فيديو"}
              </Text>
            </View>
            {durationSeconds > 0 ? (
              <Text variant="caption" style={{ color: colors.mutedForeground }}>
                {formatMinutesLabel(durationSeconds)}
              </Text>
            ) : null}
          </View>

          <View style={{ alignItems: "flex-end", gap: 2 }}>
            <Text weight="bold" style={{ textAlign: "right", fontSize: 17, color: colors.foreground }}>
              {title}
            </Text>
            <Text variant="caption" style={{ textAlign: "right", color: colors.mutedForeground }}>
              {sheikhName}
            </Text>
          </View>

          {openUrl ? (
            <PillButton
              label={youtube ? "مشاهدة الحلقة على يوتيوب" : "فتح الفيديو"}
              icon="play"
              tone="green"
              fullWidth
              onPress={() => Linking.openURL(openUrl).catch(() => undefined)}
            />
          ) : (
            <Text variant="caption" style={{ textAlign: "center", color: colors.mutedForeground }}>
              لم يُضَف رابط فيديو بعد.
            </Text>
          )}
        </View>
      </View>
    );
  }

  // 2) Telegram lesson card (clean, honest, no fake player bars)
  if (telegram?.normalizedUrl || sourceType === "telegram") {
    const openUrl = telegram?.normalizedUrl ?? null;
    return (
      <View
        style={{
          borderRadius: radius.hero,
          backgroundColor: colors.primary,
          padding: 20,
          gap: 14,
        }}
      >
        <View style={[rtlRow, { alignItems: "center", justifyContent: "space-between" }]}>
          <View
            style={[
              rtlRow,
              {
                alignItems: "center",
                gap: 6,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 5,
                backgroundColor: "rgba(255,255,255,0.16)",
              },
            ]}
          >
            <RifqahIcon name="telegram" size={14} color="#FFFFFF" strokeWidth={2.2} />
            <Text variant="caption" weight="bold" style={{ color: "#FFFFFF", fontSize: 12 }}>
              {telegram?.isTelegram ? telegram.displayLabel : "درس تليجرام"}
            </Text>
          </View>
          {durationSeconds > 0 ? (
            <Text variant="caption" style={{ color: "rgba(255,255,255,0.82)" }}>
              {formatMinutesLabel(durationSeconds)}
            </Text>
          ) : null}
        </View>

        <View style={{ alignItems: "flex-end", gap: 4 }}>
          <Text weight="bold" style={{ textAlign: "right", fontSize: 19, lineHeight: 26, color: "#FFFFFF" }}>
            {title}
          </Text>
          <Text variant="caption" style={{ textAlign: "right", color: "rgba(255,255,255,0.84)" }}>
            {sheikhName}
          </Text>
        </View>

        {openUrl ? (
          <PillButton
            label="فتح والاستماع على تليجرام"
            icon="telegram"
            tone="gold"
            fullWidth
            onPress={() => Linking.openURL(openUrl).catch(() => undefined)}
          />
        ) : (
          <Text variant="caption" style={{ textAlign: "center", color: "rgba(255,255,255,0.82)" }}>
            أضف رابط منشور عام من قناة تليجرام ليظهر زر الفتح هنا.
          </Text>
        )}
      </View>
    );
  }

  // 3) Audio lesson card (clean, honest status)
  const audioLink = isHttpUrl(mediaUri) ? mediaUri!.trim() : null;
  return (
    <View
      style={{
        borderRadius: radius.hero,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 20,
        gap: 14,
      }}
    >
      <View style={[rtlRow, { alignItems: "center", justifyContent: "space-between" }]}>
        <View
          style={[
            rtlRow,
            {
              alignItems: "center",
              gap: 6,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 5,
              backgroundColor: brand.paleYellow,
            },
          ]}
        >
          <RifqahIcon name="mic" size={14} color="#8F6E00" strokeWidth={2.2} />
          <Text variant="caption" weight="bold" style={{ color: "#8F6E00", fontSize: 12 }}>
            تسجيل صوتي
          </Text>
        </View>
        {durationSeconds > 0 ? (
          <Text variant="caption" style={{ color: colors.mutedForeground }}>
            {formatMinutesLabel(durationSeconds)}
          </Text>
        ) : null}
      </View>

      <View style={{ alignItems: "flex-end", gap: 4 }}>
        <Text weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
          {title}
        </Text>
        <Text variant="caption" style={{ textAlign: "right", color: colors.mutedForeground }}>
          {sheikhName}
        </Text>
      </View>

      {audioLink ? (
        <PillButton
          label="تشغيل الرابط الصوتي"
          icon="play"
          tone="green"
          fullWidth
          onPress={() => Linking.openURL(audioLink).catch(() => undefined)}
        />
      ) : (
        <View
          style={{
            borderRadius: 16,
            paddingHorizontal: 14,
            paddingVertical: 12,
            backgroundColor: brand.paleTeal,
          }}
        >
          <Text variant="caption" style={{ textAlign: "center", color: colors.foreground, lineHeight: 20 }}>
            {mediaFileName
              ? `الملف المرفق: ${mediaFileName}`
              : "لا يوجد ملف صوتي مرفق لهذا الدرس بعد (بيانات تجريبية)."}
          </Text>
        </View>
      )}
    </View>
  );
}
