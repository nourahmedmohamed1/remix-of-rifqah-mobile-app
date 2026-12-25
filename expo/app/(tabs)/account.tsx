import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { strings } from "@/lib/strings-ar";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;
  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top, paddingBottom: tabBarClearance + insets.bottom + 28 }}>
        <Text variant="title" weight="bold" className="text-right">{strings.account.title}</Text>
        <View className="mt-group rounded-hero bg-card px-5 py-5">
          <Text variant="subtitle" weight="bold" className="text-right">{strings.account.greeting}</Text>
          <Text className="mt-stack text-right text-muted-foreground">{strings.account.savedOnPhone}</Text>
        </View>
        <Text className="mt-group text-right text-muted-foreground">{strings.account.note}</Text>
      </ScrollView>
    </View>
  );
}