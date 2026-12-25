import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { strings } from "@/lib/strings-ar";

export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;
  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top, paddingBottom: tabBarClearance + insets.bottom + 28 }}>
        <Text variant="title" weight="bold" className="text-right">{strings.reminders.title}</Text>
        <Text className="mt-item text-right text-muted-foreground">{strings.reminders.subtitle}</Text>
        <View className="mt-group rounded-card bg-card px-4 py-5">
          <Text className="text-right">{strings.reminders.note}</Text>
        </View>
      </ScrollView>
    </View>
  );
}