import { router } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { FeatureTile, PillButton, RifqahLogo, SearchAction } from "@/components/rifqah-ui";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { appConfig } from "@/lib/app-config";
import { strings } from "@/lib/strings-ar";

function openPlaceholder(title: string) {
  router.push({ pathname: "/placeholder", params: { title } });
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: top,
          paddingBottom: tabBarClearance + insets.bottom + 28,
        }}
      >
        <View className="mb-group flex-row-reverse items-center justify-between">
          <View className="items-end gap-1">
            <Text className="text-muted-foreground">{strings.home.greeting}</Text>
            <Text variant="title" weight="bold" className="text-primary">{appConfig.appName}</Text>
          </View>
          <RifqahLogo size={72} />
        </View>

        <SearchAction label={strings.home.search} onPress={() => router.push("/search")} />

        <View className="mt-group rounded-hero bg-primary px-6 py-6">
          <View className="items-end gap-2">
            <Text className="text-primary-foreground">{strings.home.dailyTitle}</Text>
            <Text weight="bold" className="text-right text-[28px] leading-[34px] text-primary-foreground">
              {strings.home.eveningAdhkar}
            </Text>
          </View>
          <View className="mt-item items-end">
            <PillButton label={strings.home.start} tone="gold" onPress={() => openPlaceholder(strings.home.eveningAdhkar)} />
          </View>
        </View>

        <View className="mt-group gap-3">
          <View className="flex-row-reverse gap-3">
            <FeatureTile label={strings.home.sheikhs} tone="yellow" onPress={() => router.navigate("/(tabs)/sheikhs")} />
            <FeatureTile label={strings.home.tafsir} tone="teal" onPress={() => openPlaceholder(strings.home.tafsir)} />
          </View>
          <View className="flex-row-reverse gap-3">
            <FeatureTile label={strings.home.women} tone="coral" onPress={() => openPlaceholder(strings.home.women)} />
            <FeatureTile label={strings.home.kids} tone="yellow" onPress={() => openPlaceholder(strings.home.kids)} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}