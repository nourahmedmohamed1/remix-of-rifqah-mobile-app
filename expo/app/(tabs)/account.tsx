import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, ScrollView, Switch, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { DotListRow, FilterChips, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { appConfig } from "@/lib/app-config";
import { isValidPin } from "@/lib/auth";
import { formatArabicDigits } from "@/lib/format-ar";
import { useRifqahStore, type FontSizeOption } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

const FONT_LABELS: Record<FontSizeOption, string> = {
  small: "صغير",
  medium: "متوسط",
  large: "كبير",
};

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const {
    g,
    profile,
    isAdmin,
    userData,
    settings,
    updateSettings,
    addChildName,
    removeChildName,
    setParentPin,
    signOut,
  } = useRifqahStore();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;

  const [childInput, setChildInput] = useState("");
  const [pinInput, setPinInput] = useState("");

  const handleAddChild = () => {
    if (!childInput.trim()) return;
    addChildName(childInput);
    setChildInput("");
  };

  const handleSavePin = () => {
    if (!isValidPin(pinInput)) {
      Alert.alert("رمز الوالدين", "يرجى إدخال رمز مكون من ٤ أرقام.");
      return;
    }
    setParentPin(pinInput);
    setPinInput("");
    Alert.alert("رمز الوالدين", "تم حفظ رمز الوالدين بنجاح.");
  };

  const handleSignOut = () => {
    signOut();
    router.replace("/sign-in");
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: top,
          paddingBottom: tabBarClearance + insets.bottom + 28,
          gap: 14,
        }}
      >
        <Text variant="title" weight="bold" className="text-right">
          {strings.account.title}
        </Text>

        {/* Profile header card */}
        <View className="gap-1.5 rounded-hero px-5 py-5" style={{ backgroundColor: colors.primary }}>
          <View className="flex-row-reverse items-center justify-between">
            <Text variant="subtitle" weight="bold" style={{ color: "#FFFFFF" }}>
              {profile ? `${g(strings.account.greetingFem, strings.account.greetingMasc)} ${profile.name}` : g(strings.account.greetingFem, strings.account.greetingMasc)}
            </Text>
            {isAdmin ? (
              <View className="rounded-full px-3 py-1" style={{ backgroundColor: brand.gold }}>
                <Text variant="caption" weight="bold" style={{ color: brand.goldInk }}>
                  مشرف
                </Text>
              </View>
            ) : null}
          </View>
          <Text variant="caption" className="text-right" style={{ color: "rgba(255,255,255,0.82)" }}>
            {g(strings.account.savedOnPhoneFem, strings.account.savedOnPhoneMasc)}
          </Text>
          {profile?.email ? (
            <Text variant="caption" className="text-right" style={{ color: "rgba(255,255,255,0.72)" }}>
              {profile.email}
            </Text>
          ) : null}
        </View>

        {/* Admin tools */}
        {isAdmin || appConfig.isTestBuild ? (
          <DotListRow
            title={isAdmin ? "لوحة تحكم المشرف" : strings.account.adminTools}
            detail="إدارة الدروس ورفع تليجرام أو الصوت أو الفيديو"
            icon="shield"
            tone="gold"
            badge={isAdmin ? "مشرف" : "تجريبي"}
            onPress={() => router.push("/admin")}
          />
        ) : null}

        {/* Saved & Playlists */}
        <DotListRow
          title={strings.account.savedLessons}
          detail={`عدد الدروس المحفوظة: ${formatArabicDigits(userData.savedLessonIds.length)}`}
          tone="gold"
          onPress={() => router.push("/saved")}
        />
        <DotListRow
          title={strings.account.playlists}
          detail={`عدد القوائم: ${formatArabicDigits(userData.playlists.length)}`}
          tone="sage"
          onPress={() => router.push("/playlists")}
        />

        {/* Dark mode */}
        <View className="flex-row-reverse items-center justify-between rounded-card bg-card px-4 py-4">
          <Text weight="bold">{strings.account.darkMode}</Text>
          <Switch
            value={settings.theme === "dark"}
            onValueChange={(enabled) => updateSettings({ theme: enabled ? "dark" : "light" })}
            trackColor={{ false: colors.muted, true: colors.primary }}
          />
        </View>

        {/* Font size */}
        <View className="gap-2.5 rounded-card bg-card px-4 py-4">
          <Text weight="bold" className="text-right">{strings.account.fontSize}</Text>
          <FilterChips
            options={["صغير", "متوسط", "كبير"] as const}
            selected={FONT_LABELS[settings.fontSize]}
            onSelect={(label) => {
              const next: FontSizeOption = label === "صغير" ? "small" : label === "كبير" ? "large" : "medium";
              updateSettings({ fontSize: next });
            }}
          />
        </View>

        {/* City */}
        <View className="gap-2.5 rounded-card bg-card px-4 py-4">
          <Text weight="bold" className="text-right">{strings.account.city}</Text>
          <FilterChips
            options={appConfig.cities.map((c) => c.nameAr)}
            selected={appConfig.cities.find((c) => c.id === settings.cityId)?.nameAr ?? "القاهرة"}
            onSelect={(nameAr) => {
              const found = appConfig.cities.find((c) => c.nameAr === nameAr);
              if (found) updateSettings({ cityId: found.id });
            }}
          />
        </View>

        {/* Hijri offset */}
        <View className="gap-2.5 rounded-card bg-card px-4 py-4">
          <Text weight="bold" className="text-right">{strings.account.hijriOffset}</Text>
          <FilterChips
            options={["-2", "-1", "0", "+1", "+2"] as const}
            selected={settings.hijriOffset > 0 ? `+${settings.hijriOffset}` : String(settings.hijriOffset)}
            onSelect={(val) => updateSettings({ hijriOffset: Number(val) })}
          />
        </View>

        {/* Child profile & parent PIN */}
        <View className="gap-3 rounded-card bg-card px-4 py-4">
          <Text weight="bold" className="text-right">{strings.account.childProfile}</Text>
          {(profile?.childNames ?? []).map((child) => (
            <View key={child} className="flex-row-reverse items-center justify-between rounded-full px-4 py-2" style={{ backgroundColor: brand.paleYellow }}>
              <Text weight="medium">{child}</Text>
              <PillButton label={strings.common.delete} tone="coral" onPress={() => removeChildName(child)} />
            </View>
          ))}
          <View className="flex-row-reverse items-center gap-2">
            <TextInput
              value={childInput}
              onChangeText={setChildInput}
              placeholder="اسم الطفل"
              placeholderTextColor={colors.mutedForeground}
              textAlign="right"
              style={{
                flex: 1,
                backgroundColor: colors.background,
                color: colors.foreground,
                borderColor: brand.sage,
                borderWidth: 1,
                borderRadius: 999,
                paddingHorizontal: 16,
                minHeight: 46,
                fontFamily: "Tajawal_400Regular",
              }}
            />
            <PillButton label="إضافة" tone="teal" onPress={handleAddChild} />
          </View>
          <View className="flex-row-reverse items-center gap-2">
            <TextInput
              value={pinInput}
              onChangeText={(t) => setPinInput(t.replace(/[^0-9]/g, "").slice(0, 4))}
              placeholder={profile?.parentPinHash ? "تغيير الرمز (٤ أرقام)" : "تعيين رمز (٤ أرقام)"}
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              textAlign="right"
              style={{
                flex: 1,
                backgroundColor: colors.background,
                color: colors.foreground,
                borderColor: brand.sage,
                borderWidth: 1,
                borderRadius: 999,
                paddingHorizontal: 16,
                minHeight: 46,
                fontFamily: "Tajawal_400Regular",
              }}
            />
            <PillButton label="حفظ الرمز" tone="gold" onPress={handleSavePin} />
          </View>
        </View>

        <DotListRow
          title={strings.account.privacy}
          detail="ما يحفظه التطبيق على هاتفكِ وسبب حفظه"
          tone="sage"
          onPress={() => router.push("/privacy")}
        />

        <PillButton label={strings.account.logout} tone="outline" fullWidth onPress={handleSignOut} />
      </ScrollView>
    </View>
  );
}
