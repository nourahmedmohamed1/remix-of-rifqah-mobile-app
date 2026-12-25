import { router } from "expo-router";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { RifqahIcon } from "@/components/rifqah-icons";
import { DotListRow, FeatureTile, PillButton, RifqahLogo, rtlRow, SearchAction } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { appConfig } from "@/lib/app-config";
import { formatArabicDigits, formatMinutesLabel } from "@/lib/format-ar";
import { isMorningAdhkarWindow } from "@/lib/prayer-times";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { g, gender, isAdmin, city, lessons, sheikhs, userData } = useRifqahStore();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;

  const isMorning = isMorningAdhkarWindow(new Date(), city);
  const dailyAdhkarCategory = isMorning ? "morning" : "evening";
  const dailyAdhkarLabel = isMorning ? strings.home.morningAdhkar : strings.home.eveningAdhkar;

  const lastOpenedLesson = userData.lastOpenedLessonId
    ? lessons.find((l) => l.id === userData.lastOpenedLessonId) ?? null
    : null;
  const newFromFollowed = lessons
    .filter((l) => userData.followedSheikhIds.includes(l.sheikhId))
    .slice(0, 3);
  const sheikhNameById = (id: string) => sheikhs.find((s) => s.id === id)?.name ?? "";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: top,
          paddingBottom: tabBarClearance + insets.bottom + 24,
          gap: 18,
        }}
      >
        {/* Header matching http://localhost:8081/ */}
        <View style={[rtlRow, { alignItems: "center", justifyContent: "space-between" }]}>
          <View style={{ alignItems: "flex-end", gap: 2 }}>
            <Text style={{ color: colors.mutedForeground, fontSize: 15 }}>{strings.home.greeting}</Text>
            <Text variant="title" weight="bold" style={{ color: colors.primary, fontSize: 30 }}>
              {appConfig.appName}
            </Text>
          </View>
          <RifqahLogo size={54} framed />
        </View>

        <SearchAction
          label={g(strings.home.searchFem, strings.home.searchMasc)}
          onPress={() => router.push("/search")}
        />

        {/* Daily Adhkar hero card matching http://localhost:8081/ */}
        <View
          style={{
            borderRadius: radius.hero,
            backgroundColor: colors.primary,
            paddingHorizontal: 24,
            paddingVertical: 24,
          }}
        >
          <View style={{ alignItems: "flex-end", gap: 6 }}>
            <Text style={{ color: "rgba(255,255,255,0.88)", fontSize: 15 }}>
              {g(strings.home.dailyTitleFem, strings.home.dailyTitleMasc)}
            </Text>
            <Text
              weight="bold"
              style={{
                textAlign: "right",
                fontSize: 28,
                lineHeight: 36,
                color: "#FFFFFF",
              }}
            >
              {dailyAdhkarLabel}
            </Text>
          </View>
          <View style={{ marginTop: 16, alignItems: "flex-end" }}>
            <PillButton
              label={g(strings.home.startFem, strings.home.startMasc)}
              tone="gold"
              onPress={() => router.push({ pathname: "/adhkar", params: { category: dailyAdhkarCategory } })}
            />
          </View>
        </View>

        {/* Feature tiles 2x2 matching http://localhost:8081/ */}
        <View style={{ gap: 12 }}>
          <View style={[rtlRow, { gap: 12 }]}>
            <FeatureTile
              label={strings.home.sheikhs}
              tone="yellow"
              onPress={() => router.navigate("/(tabs)/sheikhs")}
            />
            <FeatureTile
              label={strings.home.tafsir}
              tone="teal"
              onPress={() => router.push({ pathname: "/search", params: { topic: "تفسير" } })}
            />
          </View>
          <View style={[rtlRow, { gap: 12 }]}>
            {gender !== "man" ? (
              <FeatureTile
                label={strings.home.women}
                tone="coral"
                onPress={() => router.push("/women")}
              />
            ) : (
              <FeatureTile
                label="المصحف والوِرد"
                tone="teal"
                onPress={() => router.push("/mushaf")}
              />
            )}
            <FeatureTile
              label={strings.home.kids}
              tone="yellow"
              onPress={() => router.push("/kids")}
            />
          </View>
        </View>

        {/* Admin dashboard shortcut */}
        {isAdmin ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/admin")}
            style={[
              rtlRow,
              {
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: radius.card,
                paddingHorizontal: 16,
                paddingVertical: 14,
                backgroundColor: brand.paleYellow,
              },
            ]}
          >
            <View style={[rtlRow, { flex: 1, alignItems: "center", gap: 10 }]}>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: "#FFFFFF",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <RifqahIcon name="shield" size={18} color="#8F6E00" strokeWidth={2.2} />
              </View>
              <View style={{ flex: 1, alignItems: "flex-end" }}>
                <Text weight="bold" style={{ color: colors.foreground, fontSize: 15 }}>
                  لوحة تحكم المشرف
                </Text>
                <Text variant="caption" style={{ color: colors.mutedForeground, fontSize: 12 }}>
                  إدارة الدروس ورفع تليجرام أو صوت أو فيديو
                </Text>
              </View>
            </View>
            <RifqahIcon name="chevronLeft" size={18} color="#8F6E00" />
          </Pressable>
        ) : null}

        {/* Last opened lesson */}
        {lastOpenedLesson ? (
          <View style={{ gap: 8 }}>
            <Text variant="subtitle" weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
              {g(strings.home.lastOpenedFem, strings.home.lastOpenedMasc)}
            </Text>
            <DotListRow
              title={lastOpenedLesson.title}
              detail={`${sheikhNameById(lastOpenedLesson.sheikhId)} • ${formatMinutesLabel(lastOpenedLesson.durationSeconds)}`}
              tone="gold"
              badge={lastOpenedLesson.topic === "other" ? strings.common.other : lastOpenedLesson.topic}
              onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lastOpenedLesson.id } })}
            />
          </View>
        ) : null}

        {/* New from followed sheikhs */}
        {newFromFollowed.length > 0 ? (
          <View style={{ gap: 8 }}>
            <Text variant="subtitle" weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
              {g(strings.home.newFromSheikhsFem, strings.home.newFromSheikhsMasc)}
            </Text>
            <View style={{ gap: 10 }}>
              {newFromFollowed.map((lesson) => (
                <DotListRow
                  key={lesson.id}
                  title={lesson.title}
                  detail={`${sheikhNameById(lesson.sheikhId)} • ${formatMinutesLabel(lesson.durationSeconds)}`}
                  tone="sage"
                  onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } })}
                />
              ))}
            </View>
          </View>
        ) : null}

        {gender !== "man" ? (
          <DotListRow
            title="المصحف والوِرد"
            detail={`آخر موضع محفوظ: صفحة ${formatArabicDigits(userData.mushafPosition ?? 1)} من ٦٠٤`}
            icon="quran"
            tone="sage"
            onPress={() => router.push("/mushaf")}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}
