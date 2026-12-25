import { router } from "expo-router";
import { Linking, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { appConfig } from "@/lib/app-config";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

export default function WomenScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { gender } = useRifqahStore();

  if (gender === "man") {
    return (
      <View className="flex-1 bg-background px-5" style={{ paddingTop: insets.top + 16 }}>
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <View className="mt-8 rounded-hero bg-card px-5 py-8">
          <Text className="text-center text-muted-foreground">{strings.women.hiddenNote}</Text>
        </View>
      </View>
    );
  }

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

        <View className="gap-2 rounded-hero px-6 py-7" style={{ backgroundColor: brand.paleCoral }}>
          <Text variant="title" weight="bold" className="text-right" style={{ color: colors.foreground }}>
            {strings.women.headerTitle}
          </Text>
          <Text className="text-right" style={{ color: colors.mutedForeground }}>
            {strings.women.headerSubtitle}
          </Text>
        </View>

        <View className="gap-3">
          <DotListRow title={strings.women.step1Title} detail={strings.women.step1Sub} tone="coral" />
          <DotListRow title={strings.women.step2Title} detail={strings.women.step2Sub} tone="gold" />
          <DotListRow title={strings.women.step3Title} detail={strings.women.step3Sub} tone="sage" />
        </View>

        <PillButton
          label={strings.women.requestJoin}
          tone="green"
          fullWidth
          onPress={() => Linking.openURL(appConfig.womenJoinRequestUrl).catch(() => undefined)}
        />

        <Text variant="caption" className="text-center text-muted-foreground">
          لا يحتوي التطبيق على رابط القناة الخاصة لحمايتها. تتم الموافقة من المشرفة داخل تليجرام.
        </Text>
      </ScrollView>
    </View>
  );
}
