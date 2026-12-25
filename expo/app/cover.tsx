import { router } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PillButton, RifqahLogo, rtlRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

export default function CoverScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { markCoverSeen } = useRifqahStore();

  const handleStart = () => {
    markCoverSeen();
    router.replace("/sign-in");
  };

  const handleSignUp = () => {
    markCoverSeen();
    router.replace("/sign-up");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "space-between",
          paddingHorizontal: 24,
          paddingTop: insets.top + (Platform.OS === "ios" ? 28 : 34),
          paddingBottom: insets.bottom + 28,
        }}
      >
        {/* Top pill matching http://localhost:8081/cover */}
        <View style={{ alignItems: "center" }}>
          <View
            style={{
              borderRadius: 999,
              paddingHorizontal: 18,
              paddingVertical: 8,
              backgroundColor: brand.paleTeal,
            }}
          >
            <Text variant="caption" weight="bold" style={{ color: colors.primary, fontSize: 13 }}>
              {strings.cover.badge}
            </Text>
          </View>
        </View>

        {/* Center hero matching http://localhost:8081/cover */}
        <View style={{ alignItems: "center", gap: 18, marginVertical: 24 }}>
          <RifqahLogo size={108} framed />

          <Text
            weight="bold"
            style={{
              textAlign: "center",
              fontSize: 42,
              lineHeight: 50,
              color: colors.primary,
            }}
          >
            {strings.cover.title}
          </Text>

          <Text
            style={{
              maxWidth: 320,
              textAlign: "center",
              fontSize: 17,
              lineHeight: 28,
              color: colors.mutedForeground,
            }}
          >
            {strings.cover.subtitle}
          </Text>

          {/* 3 soft pastel feature pills */}
          <View style={[rtlRow, { justifyContent: "center", flexWrap: "wrap", gap: 10, marginTop: 4 }]}>
            <View style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: brand.paleTeal }}>
              <Text variant="caption" weight="medium" style={{ color: colors.foreground, fontSize: 13 }}>
                دروس وصوتيات
              </Text>
            </View>
            <View style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: brand.paleYellow }}>
              <Text variant="caption" weight="medium" style={{ color: colors.foreground, fontSize: 13 }}>
                أذكار ووِرد
              </Text>
            </View>
            <View style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: brand.paleCoral }}>
              <Text variant="caption" weight="medium" style={{ color: colors.foreground, fontSize: 13 }}>
                جيل رفقة
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom buttons matching http://localhost:8081/cover */}
        <View style={{ gap: 12 }}>
          <PillButton label={strings.cover.start} tone="green" fullWidth onPress={handleStart} />
          <PillButton label="إنشاء حساب جديد" tone="outline" fullWidth onPress={handleSignUp} />
          <Text
            variant="caption"
            style={{ textAlign: "center", marginTop: 4, color: colors.mutedForeground, fontSize: 13 }}
          >
            {strings.cover.footerNote}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
