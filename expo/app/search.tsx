import { router } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { strings } from "@/lib/strings-ar";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16), paddingBottom: insets.bottom + 24 }}>
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text variant="title" weight="bold" className="mt-item text-right">{strings.search.title}</Text>
        <View className="mt-group rounded-card bg-card px-4 py-5">
          <Text className="text-right text-muted-foreground">{strings.search.note}</Text>
        </View>
      </ScrollView>
    </View>
  );
}