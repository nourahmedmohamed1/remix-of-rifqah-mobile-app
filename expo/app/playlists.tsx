import { router } from "expo-router";
import { useState } from "react";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow, FormField, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { formatArabicDigits } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";

export default function PlaylistsScreen() {
  const insets = useSafeAreaInsets();
  const { userData, createPlaylist, deletePlaylist } = useRifqahStore();
  const [name, setName] = useState("");

  const handleCreate = () => {
    if (!name.trim()) return;
    createPlaylist(name);
    setName("");
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 28,
          gap: 14,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text variant="title" weight="bold" className="text-right">
          {strings.account.playlists}
        </Text>

        <View className="gap-3 rounded-card bg-card px-4 py-4">
          <FormField
            label="قائمة جديدة"
            value={name}
            onChangeText={setName}
            placeholder="مثال: دروس الصباح"
          />
          <PillButton label="إنشاء قائمة" tone="green" fullWidth onPress={handleCreate} />
        </View>

        {userData.playlists.length === 0 ? (
          <View className="rounded-card bg-card px-4 py-8">
            <Text className="text-center text-muted-foreground">{strings.common.empty}</Text>
          </View>
        ) : (
          userData.playlists.map((pl) => (
            <View key={pl.id} className="gap-2 rounded-card bg-card px-4 py-4">
              <DotListRow
                title={pl.name}
                detail={`عدد الدروس: ${formatArabicDigits(pl.lessonIds.length)}`}
                tone="sage"
              />
              <View className="items-end">
                <PillButton label={strings.common.delete} tone="coral" onPress={() => deletePlaylist(pl.id)} />
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
