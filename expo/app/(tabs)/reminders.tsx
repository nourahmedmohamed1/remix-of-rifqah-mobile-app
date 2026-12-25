import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { RifqahIcon, type RifqahIconName } from "@/components/rifqah-icons";
import { PillButton, rtlRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { appConfig } from "@/lib/app-config";
import type { ReminderType } from "@/lib/content";
import { formatArabicDigits, formatClockAr } from "@/lib/format-ar";
import {
  formatGregorianAr,
  formatHijriAr,
  getUpcomingFastingReminderDates,
  gregorianToHijri,
} from "@/lib/hijri";
import { calculateEgyptianPrayerTimes } from "@/lib/prayer-times";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";

const REMINDER_META: Record<
  ReminderType,
  {
    title: string;
    icon: RifqahIconName;
    tintBg: "paleYellow" | "paleTeal" | "paleCoral";
    iconColor: string;
    route?: "/adhkar" | "/mushaf";
    category?: string;
  }
> = {
  morning: {
    title: "أذكار الصباح",
    icon: "sun",
    tintBg: "paleYellow",
    iconColor: "#8F6E00",
    route: "/adhkar",
    category: "morning",
  },
  evening: {
    title: "أذكار المساء",
    icon: "moon",
    tintBg: "paleTeal",
    iconColor: "#2C5950",
    route: "/adhkar",
    category: "evening",
  },
  sleep: {
    title: "أذكار النوم",
    icon: "sparkles",
    tintBg: "paleTeal",
    iconColor: "#2C5950",
    route: "/adhkar",
    category: "sleep",
  },
  fasting: {
    title: "صيام الاثنين والخميس",
    icon: "star",
    tintBg: "paleYellow",
    iconColor: "#8F6E00",
  },
  "white-days": {
    title: "الأيام البيض (١٣، ١٤، ١٥)",
    icon: "moon",
    tintBg: "paleCoral",
    iconColor: "#B54846",
  },
  "quran-wird": {
    title: "الورد القرآني اليومي",
    icon: "quran",
    tintBg: "paleTeal",
    iconColor: "#2C5950",
    route: "/mushaf",
  },
};

export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { g, reminders, updateReminder, city, settings } = useRifqahStore();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;
  const [scheduling, setScheduling] = useState(false);

  const now = useMemo(() => new Date(), []);
  const prayers = useMemo(() => calculateEgyptianPrayerTimes(now, city), [now, city]);
  const todayHijri = useMemo(() => gregorianToHijri(now, settings.hijriOffset), [now, settings.hijriOffset]);
  const gregorianText = useMemo(() => formatArabicDigits(formatGregorianAr(now)), [now]);
  const hijriText = useMemo(() => formatArabicDigits(formatHijriAr(todayHijri)), [todayHijri]);
  const upcomingFasting = useMemo(
    () => getUpcomingFastingReminderDates(now, 30, settings.hijriOffset).slice(0, 6),
    [now, settings.hijriOffset],
  );

  const describeSchedule = (type: ReminderType, time: string | null, offsetMinutes: number) => {
    if (type === "morning") return `بعد أذان الفجر (${formatClockAr(prayers.fajr)}) بـ ${formatArabicDigits(offsetMinutes)} دقيقة`;
    if (type === "evening") return `بعد أذان العصر (${formatClockAr(prayers.asr)}) بـ ${formatArabicDigits(offsetMinutes)} دقيقة`;
    if (type === "fasting") return "مساء الأحد والأربعاء (ليلة الصيام)";
    if (type === "white-days") return "مساء ١٢ و١٣ و١٤ هجريًا (ليلة كل يوم)";
    return time ? `يوميًا الساعة ${formatClockAr(time)}` : "وقت غير محدد";
  };

  const handleTestNotification = async () => {
    if (Platform.OS === "web") {
      Alert.alert("الإشعارات", "إشعار الاختبار يعمل على تطبيق الهاتف (Android / iOS).");
      return;
    }
    try {
      setScheduling(true);
      const perms = await Notifications.requestPermissionsAsync();
      if (perms.status !== "granted") {
        Alert.alert("صلاحية الإشعارات", "يرجى تفعيل صلاحية الإشعارات من إعدادات الهاتف.");
        return;
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "رفقة",
          body: "هذا إشعار تجريبي بعد دقيقة واحدة للتأكد من عمل التذكيرات.",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 60,
        },
      });
      Alert.alert("تمت الجدولة", "سيصل الإشعار التجريبي خلال دقيقة واحدة.");
    } catch {
      Alert.alert("تعذرت الجدولة", "حدث خطأ أثناء جدولة الإشعار التجريبي.");
    } finally {
      setScheduling(false);
    }
  };

  const prayerItems = [
    { label: "الفجر", time: formatClockAr(prayers.fajr) },
    { label: "الظهر", time: formatClockAr(prayers.dhuhr) },
    { label: "العصر", time: formatClockAr(prayers.asr) },
    { label: "المغرب", time: formatClockAr(prayers.maghrib) },
    { label: "العشاء", time: formatClockAr(prayers.isha) },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: top,
          paddingBottom: tabBarClearance + insets.bottom + 24,
          gap: 16,
        }}
      >
        {/* Header */}
        <View style={{ alignItems: "flex-end", gap: 4 }}>
          <Text variant="title" weight="bold" style={{ color: colors.primary }}>
            {strings.reminders.title}
          </Text>
          <Text variant="caption" style={{ color: colors.mutedForeground, fontSize: 14 }}>
            {g(strings.reminders.subtitleFem, strings.reminders.subtitleMasc)}
          </Text>
        </View>

        {/* Real Date + Prayer Times Hero Card */}
        <View
          style={{
            borderRadius: radius.hero,
            backgroundColor: colors.primary,
            paddingHorizontal: 18,
            paddingVertical: 20,
            gap: 14,
          }}
        >
          <View style={{ alignItems: "flex-end", gap: 3 }}>
            <Text variant="caption" style={{ color: "rgba(255,255,255,0.78)", fontSize: 12 }}>
              {city.nameAr} • بتوقيت مصر
            </Text>
            <Text weight="bold" style={{ color: "#FFFFFF", fontSize: 20, textAlign: "right" }}>
              {hijriText}
            </Text>
            <Text variant="caption" style={{ color: brand.gold, fontSize: 13, textAlign: "right" }}>
              {gregorianText}
            </Text>
          </View>

          {/* All 5 prayer times */}
          <View
            style={[
              rtlRow,
              {
                justifyContent: "space-between",
                borderRadius: 18,
                backgroundColor: "rgba(255,255,255,0.12)",
                paddingHorizontal: 10,
                paddingVertical: 12,
              },
            ]}
          >
            {prayerItems.map((p) => (
              <View key={p.label} style={{ alignItems: "center", gap: 3, flex: 1 }}>
                <Text variant="caption" style={{ color: "rgba(255,255,255,0.75)", fontSize: 11 }}>
                  {p.label}
                </Text>
                <Text weight="bold" style={{ color: "#FFFFFF", fontSize: 12 }}>
                  {p.time}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Reminder Toggles */}
        <View style={{ gap: 10 }}>
          {reminders.map((rem) => {
            const meta = REMINDER_META[rem.type];
            return (
              <View
                key={rem.id}
                style={{
                  borderRadius: radius.card,
                  backgroundColor: colors.card,
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                  gap: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View style={[rtlRow, { alignItems: "center", gap: 12 }]}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: brand[meta.tintBg],
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <RifqahIcon name={meta.icon} size={19} color={meta.iconColor} strokeWidth={2} />
                  </View>

                  <View style={{ flex: 1, alignItems: "flex-end", gap: 2 }}>
                    <Text weight="bold" style={{ textAlign: "right", fontSize: 15, color: colors.foreground }}>
                      {meta.title}
                    </Text>
                    <Text variant="caption" style={{ textAlign: "right", fontSize: 12, color: colors.mutedForeground }}>
                      {describeSchedule(rem.type, rem.time, rem.offsetMinutes)}
                    </Text>
                  </View>

                  <Switch
                    value={rem.enabled}
                    onValueChange={(enabled) => updateReminder(rem.id, { enabled })}
                    trackColor={{ false: colors.muted, true: colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {meta.route ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      meta.category
                        ? router.push({ pathname: "/adhkar", params: { category: meta.category } })
                        : router.push("/mushaf")
                    }
                    style={[
                      rtlRow,
                      {
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderRadius: 14,
                        backgroundColor: brand.paleTeal,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                      },
                    ]}
                  >
                    <Text variant="caption" weight="bold" style={{ color: colors.primary, fontSize: 12 }}>
                      {meta.route === "/mushaf" ? strings.reminders.openMushaf : `فتح ${meta.title}`}
                    </Text>
                    <RifqahIcon name="chevronLeft" size={16} color={colors.primary} />
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </View>

        {/* Upcoming Fasting Dates (Real dates) */}
        <View
          style={{
            borderRadius: radius.card,
            backgroundColor: brand.paleYellow,
            padding: 16,
            gap: 8,
          }}
        >
          <View style={[rtlRow, { alignItems: "center", gap: 8 }]}>
            <RifqahIcon name="star" size={17} color="#8F6E00" strokeWidth={2.2} />
            <Text weight="bold" style={{ color: colors.foreground, fontSize: 15 }}>
              أقرب أيام الصيام (٣٠ يومًا قادمة)
            </Text>
          </View>
          {upcomingFasting.map((item, idx) => (
            <View
              key={`${item.reason}-${idx}`}
              style={[
                rtlRow,
                {
                  alignItems: "center",
                  gap: 8,
                  paddingVertical: 4,
                  borderTopWidth: idx === 0 ? 0 : 1,
                  borderTopColor: "rgba(143,110,0,0.12)",
                },
              ]}
            >
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#8F6E00" }} />
              <Text variant="caption" style={{ color: colors.foreground, textAlign: "right", flex: 1, fontSize: 13 }}>
                {formatArabicDigits(item.labelAr)}
              </Text>
            </View>
          ))}
        </View>

        {appConfig.isTestBuild ? (
          <PillButton
            label={scheduling ? "جاري الجدولة..." : strings.reminders.testNotification}
            icon="bell"
            tone="outline"
            fullWidth
            disabled={scheduling}
            onPress={handleTestNotification}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}
