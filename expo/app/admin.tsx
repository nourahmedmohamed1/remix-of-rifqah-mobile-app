import { router } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RifqahIcon, type RifqahIconName } from "@/components/rifqah-icons";
import { DotListRow, PillButton, RifqahLogo, rtlRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { formatArabicDigits, formatMinutesLabel } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";

const UPLOAD_OPTIONS: Array<{
  source: "telegram" | "audio" | "video";
  title: string;
  subtitle: string;
  icon: RifqahIconName;
  bg: "paleTeal" | "paleYellow" | "paleCoral";
  iconColor: string;
}> = [
  { source: "telegram", title: "رابط تليجرام", subtitle: "قناة عامة", icon: "telegram", bg: "paleTeal", iconColor: "#2C5950" },
  { source: "audio", title: "ملف صوتي", subtitle: "MP3 / M4A", icon: "mic", bg: "paleYellow", iconColor: "#8F6E00" },
  { source: "video", title: "فيديو", subtitle: "MP4 / رابط", icon: "video", bg: "paleCoral", iconColor: "#B54846" },
];

export default function AdminDashboardScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { profile, sheikhs, series, lessons, customLessons, deleteLesson, signOut } = useRifqahStore();

  const telegramCount = lessons.filter((l) => Boolean(l.telegramUrl)).length;
  const sheikhNameById = (id: string) => sheikhs.find((s) => s.id === id)?.name ?? "";

  const handleDelete = (id: string, title: string) => {
    Alert.alert("حذف الدرس", `هل تريدين حذف "${title}"؟`, [
      { text: strings.common.cancel, style: "cancel" },
      { text: strings.common.delete, style: "destructive", onPress: () => deleteLesson(id) },
    ]);
  };

  const handleSignOut = () => {
    signOut();
    router.replace("/sign-in");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 16 : 20),
          paddingBottom: insets.bottom + 36,
          gap: 18,
        }}
      >
        {/* Top bar */}
        <View style={[rtlRow, { alignItems: "center", justifyContent: "space-between" }]}>
          <View style={{ alignItems: "flex-end", gap: 4 }}>
            <View
              style={[
                rtlRow,
                {
                  alignItems: "center",
                  gap: 4,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  backgroundColor: brand.paleYellow,
                },
              ]}
            >
              <RifqahIcon name="shield" size={12} color="#8F6E00" strokeWidth={2.2} />
              <Text variant="caption" weight="bold" style={{ color: "#8F6E00", fontSize: 11 }}>
                لوحة المشرف
              </Text>
            </View>
            <Text variant="title" weight="bold" style={{ color: colors.primary }}>
              أهلًا يا {profile?.name ?? "نور"}
            </Text>
          </View>
          <RifqahLogo size={46} framed />
        </View>

        {/* Stats hero matching web style */}
        <View
          style={{
            gap: 16,
            borderRadius: radius.hero,
            backgroundColor: colors.primary,
            paddingHorizontal: 20,
            paddingVertical: 20,
          }}
        >
          <View style={[rtlRow, { alignItems: "center", justifyContent: "space-between" }]}>
            <Text weight="bold" style={{ fontSize: 16, color: "#FFFFFF" }}>
              ملخص المحتوى
            </Text>
            <Text variant="caption" style={{ color: "rgba(255,255,255,0.78)" }}>
              {profile?.email ?? "nour@admin.com"}
            </Text>
          </View>

          <View style={[rtlRow, { gap: 10 }]}>
            <View style={{ flex: 1, alignItems: "center", borderRadius: 16, paddingVertical: 12, backgroundColor: "rgba(255,255,255,0.14)" }}>
              <Text weight="bold" style={{ fontSize: 22, color: brand.gold }}>
                {formatArabicDigits(lessons.length)}
              </Text>
              <Text variant="caption" style={{ color: "rgba(255,255,255,0.88)", fontSize: 12 }}>
                الدروس
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: "center", borderRadius: 16, paddingVertical: 12, backgroundColor: "rgba(255,255,255,0.14)" }}>
              <Text weight="bold" style={{ fontSize: 22, color: "#FFFFFF" }}>
                {formatArabicDigits(sheikhs.length)}
              </Text>
              <Text variant="caption" style={{ color: "rgba(255,255,255,0.88)", fontSize: 12 }}>
                الشيوخ
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: "center", borderRadius: 16, paddingVertical: 12, backgroundColor: "rgba(255,255,255,0.14)" }}>
              <Text weight="bold" style={{ fontSize: 22, color: "#FFFFFF" }}>
                {formatArabicDigits(customLessons.length || telegramCount)}
              </Text>
              <Text variant="caption" style={{ color: "rgba(255,255,255,0.88)", fontSize: 12 }}>
                {customLessons.length > 0 ? "مرفوعاتكِ" : "تليجرام"}
              </Text>
            </View>
          </View>

          <PillButton
            label="معاينة التطبيق كمستخدم"
            tone="gold"
            fullWidth
            onPress={() => router.replace("/(tabs)")}
          />
        </View>

        {/* Upload tiles */}
        <View style={{ gap: 10 }}>
          <Text variant="subtitle" weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
            إضافة درس جديد
          </Text>
          <View style={[rtlRow, { gap: 10 }]}>
            {UPLOAD_OPTIONS.map((opt) => (
              <Pressable
                key={opt.source}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/admin-upload", params: { source: opt.source } })}
                style={{
                  flex: 1,
                  alignItems: "center",
                  gap: 6,
                  borderRadius: radius.card,
                  paddingHorizontal: 8,
                  paddingVertical: 16,
                  backgroundColor: brand[opt.bg],
                }}
              >
                <RifqahIcon name={opt.icon} size={22} color={opt.iconColor} strokeWidth={2.1} />
                <Text weight="bold" style={{ textAlign: "center", fontSize: 13, color: colors.foreground }}>
                  {opt.title}
                </Text>
                <Text variant="caption" style={{ textAlign: "center", fontSize: 11, color: colors.mutedForeground }}>
                  {opt.subtitle}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Uploaded lessons list */}
        <View style={{ gap: 10 }}>
          <Text variant="subtitle" weight="bold" style={{ textAlign: "right", fontSize: 18, color: colors.foreground }}>
            الدروس المضافة ({formatArabicDigits(customLessons.length)})
          </Text>

          {customLessons.length === 0 ? (
            <View style={{ alignItems: "center", gap: 6, borderRadius: radius.card, backgroundColor: colors.card, paddingHorizontal: 20, paddingVertical: 26 }}>
              <Text weight="bold" style={{ textAlign: "center", color: colors.foreground }}>
                لا توجد دروس مرفوعة بعد
              </Text>
              <Text variant="caption" style={{ textAlign: "center", color: colors.mutedForeground }}>
                اختاري طريقة الرفع بالأعلى لإضافة أول درس.
              </Text>
            </View>
          ) : (
            customLessons.map((lesson) => (
              <View key={lesson.id} style={{ gap: 10, borderRadius: radius.card, backgroundColor: colors.card, padding: 16 }}>
                <DotListRow
                  title={lesson.title}
                  detail={`${sheikhNameById(lesson.sheikhId)} • ${formatMinutesLabel(lesson.durationSeconds)}`}
                  icon={lesson.sourceType === "video" ? "video" : lesson.sourceType === "audio" ? "mic" : "telegram"}
                  tone="sage"
                />
                <View style={[rtlRow, { gap: 8 }]}>
                  <View style={{ flex: 1 }}>
                    <PillButton
                      label="معاينة"
                      tone="teal"
                      fullWidth
                      onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } })}
                    />
                  </View>
                  <PillButton label="حذف" tone="coral" onPress={() => handleDelete(lesson.id, lesson.title)} />
                </View>
              </View>
            ))
          )}
        </View>

        <DotListRow
          title={`السلاسل المسجلة: ${formatArabicDigits(series.length)}`}
          detail="أي درس تضيفينه يظهر فورًا في البحث وصفحة الشيخ"
          icon="book"
          tone="sage"
        />

        <PillButton label={strings.account.logout} tone="outline" fullWidth onPress={handleSignOut} />
      </ScrollView>
    </View>
  );
}
