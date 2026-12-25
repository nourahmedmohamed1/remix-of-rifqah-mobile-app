import { router } from "expo-router";
import { useState } from "react";
import { BackHandler, Modal, Platform, ScrollView, TextInput, View } from "react-native";
import { useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DotListRow, FeatureTile, PillButton, RifqahLogo } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { kidsContent, type KidsCategory } from "@/lib/content";
import { formatMinutesLabel } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

const CATEGORY_LABELS: Record<KidsCategory, string> = {
  stories: strings.kids.stories,
  quran: strings.kids.quran,
  adhkar: strings.kids.adhkar,
  manners: strings.kids.manners,
};

export default function KidsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { profile, verifyParentPin } = useRifqahStore();

  const [selectedCategory, setSelectedCategory] = useState<KidsCategory | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const hasPin = Boolean(profile?.parentPinHash);
  const childName = profile?.childNames[0] ?? "بطلنا";

  const requestExit = () => {
    if (!hasPin) {
      router.back();
      return;
    }
    setPinInput("");
    setPinError("");
    setPinModalOpen(true);
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!hasPin) return false;
      requestExit();
      return true;
    });
    return () => sub.remove();
  });

  const confirmExitPin = () => {
    if (verifyParentPin(pinInput)) {
      setPinModalOpen(false);
      router.back();
    } else {
      setPinError(strings.kids.wrongPin);
    }
  };

  const todayItems = [...kidsContent.stories.slice(0, 1), ...kidsContent.adhkar.slice(0, 1)];
  const activeItems = selectedCategory ? kidsContent[selectedCategory] : [];

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 16 : 22),
          paddingBottom: insets.bottom + 32,
          gap: 16,
        }}
      >
        <View className="items-center gap-2">
          <RifqahLogo size={76} />
          <Text variant="title" weight="bold" style={{ color: colors.primary }}>
            {strings.kids.greetingPrefix} {childName}
          </Text>
          {!hasPin ? (
            <Text variant="caption" className="text-center text-muted-foreground">
              {strings.kids.setPinPrompt}
            </Text>
          ) : null}
        </View>

        {selectedCategory ? (
          <View className="gap-3">
            <View className="flex-row-reverse items-center justify-between">
              <Text variant="subtitle" weight="bold">
                {CATEGORY_LABELS[selectedCategory]}
              </Text>
              <PillButton label="العودة للأقسام" tone="teal" onPress={() => setSelectedCategory(null)} />
            </View>
            {activeItems.map((item) => (
              <DotListRow
                key={item.id}
                title={item.title}
                detail={`${item.summary} • ${formatMinutesLabel(item.durationSeconds)}`}
                tone="gold"
              />
            ))}
          </View>
        ) : (
          <>
            <View className="gap-3">
              <View className="flex-row-reverse gap-3">
                <FeatureTile label={strings.kids.stories} tone="yellow" onPress={() => setSelectedCategory("stories")} />
                <FeatureTile label={strings.kids.quran} tone="teal" onPress={() => setSelectedCategory("quran")} />
              </View>
              <View className="flex-row-reverse gap-3">
                <FeatureTile label={strings.kids.adhkar} tone="coral" onPress={() => setSelectedCategory("adhkar")} />
                <FeatureTile label={strings.kids.manners} tone="yellow" onPress={() => setSelectedCategory("manners")} />
              </View>
            </View>

            <View className="gap-2.5">
              <Text variant="subtitle" weight="bold" className="text-right">
                {strings.kids.listenToday}
              </Text>
              {todayItems.map((item) => (
                <DotListRow
                  key={item.id}
                  title={item.title}
                  detail={formatMinutesLabel(item.durationSeconds)}
                  tone="sage"
                />
              ))}
            </View>
          </>
        )}

        <View className="pt-2">
          <PillButton label={strings.kids.exitKids} tone="outline" fullWidth onPress={requestExit} />
        </View>
      </ScrollView>

      <Modal visible={pinModalOpen} transparent animationType="fade" onRequestClose={() => setPinModalOpen(false)}>
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full max-w-[340px] gap-4 rounded-hero bg-card px-6 py-6">
            <Text variant="subtitle" weight="bold" className="text-center">
              {strings.kids.enterPinTitle}
            </Text>
            <TextInput
              value={pinInput}
              onChangeText={(text) => {
                setPinInput(text.replace(/[^0-9]/g, "").slice(0, 4));
                setPinError("");
              }}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              textAlign="center"
              placeholder="••••"
              placeholderTextColor={colors.mutedForeground}
              style={{
                backgroundColor: colors.background,
                color: colors.foreground,
                borderColor: pinError ? colors.destructive : brand.sage,
                borderWidth: 1,
                borderRadius: 16,
                minHeight: 52,
                fontSize: 22,
                letterSpacing: 8,
              }}
            />
            {pinError ? (
              <Text variant="caption" className="text-center" style={{ color: colors.destructive }}>
                {pinError}
              </Text>
            ) : null}
            <View className="flex-row-reverse gap-3">
              <View className="flex-1">
                <PillButton label={strings.common.confirm} tone="green" fullWidth onPress={confirmExitPin} />
              </View>
              <View className="flex-1">
                <PillButton label={strings.common.cancel} tone="outline" fullWidth onPress={() => setPinModalOpen(false)} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
