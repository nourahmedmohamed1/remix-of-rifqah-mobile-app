import { router } from "expo-router";
import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { DotListRow } from "@/components/rifqah-ui";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { formatArabicDigits } from "@/lib/format-ar";
import { lessonCountForSheikh, sheikhs } from "@/lib/content";
import { strings } from "@/lib/strings-ar";

export default function SheikhsScreen() {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 16 : insets.top + 16;

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={sheikhs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: top,
          paddingBottom: tabBarClearance + insets.bottom + 28,
          gap: 12,
        }}
        ListHeaderComponent={
          <View className="mb-group gap-2">
            <Text variant="title" weight="bold" className="text-right">{strings.sheikhs.title}</Text>
            <Text className="text-right text-muted-foreground">{strings.sheikhs.placeholderNote}</Text>
            <Text variant="caption" className="text-right">{strings.common.sampleData}</Text>
          </View>
        }
        ListEmptyComponent={<Text className="text-right text-muted-foreground">{strings.sheikhs.empty}</Text>}
        renderItem={({ item, index }) => (
          <DotListRow
            title={item.name}
            detail={`${strings.sheikhs.lessonCount}: ${formatArabicDigits(lessonCountForSheikh(item.id))}`}
            tone={index === 0 ? "gold" : "sage"}
            onPress={() => router.push({ pathname: "/placeholder", params: { title: item.name } })}
          />
        )}
      />
    </View>
  );
}