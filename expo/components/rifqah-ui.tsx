import { Image, Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { useBrandColors, useThemeColors } from "@/lib/theme";

export function RifqahLogo({ size = 72 }: { size?: number }) {
  return (
    <Image
      source={require("../assets/rifqah-logo.png")}
      resizeMode="contain"
      accessible
      accessibilityLabel="شعار رفقة"
      style={{ width: size, height: size }}
    />
  );
}

export function SearchAction({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[54px] flex-row items-center justify-end rounded-full border px-5 active:bg-secondary"
      style={{ backgroundColor: colors.card, borderColor: brand.sage }}
    >
      <Text style={{ color: colors.mutedForeground }}>{label}</Text>
    </Pressable>
  );
}

export function PillButton({
  label,
  onPress,
  tone = "green",
}: {
  label: string;
  onPress: () => void;
  tone?: "green" | "gold";
}) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  const isGold = tone === "gold";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] min-w-[112px] items-center justify-center rounded-full px-7 active:opacity-80"
      style={{ backgroundColor: isGold ? brand.gold : colors.primary }}
    >
      <Text weight="bold" style={{ color: isGold ? brand.goldInk : colors.primaryForeground }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FeatureTile({
  label,
  tone,
  onPress,
}: {
  label: string;
  tone: "yellow" | "teal" | "coral";
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  const backgroundColor =
    tone === "yellow" ? brand.paleYellow : tone === "teal" ? brand.paleTeal : brand.paleCoral;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[104px] flex-1 items-center justify-center rounded-hero px-3 active:opacity-80"
      style={{ backgroundColor }}
    >
      <Text weight="bold" className="text-center" style={{ color: colors.foreground }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function DotListRow({
  title,
  detail,
  tone = "sage",
  onPress,
}: {
  title: string;
  detail: string;
  tone?: "gold" | "sage" | "coral";
  onPress?: () => void;
}) {
  const brand = useBrandColors();
  const dot = tone === "gold" ? brand.gold : tone === "coral" ? brand.coral : brand.sage;
  const contents = (
    <View className="flex-row-reverse items-center gap-3">
      <View className="h-3 w-3 rounded-full" style={{ backgroundColor: dot }} />
      <View className="flex-1 items-end gap-1">
        <Text weight="bold" className="text-right">{title}</Text>
        <Text className="text-right text-muted-foreground">{detail}</Text>
      </View>
    </View>
  );

  if (!onPress) return <View className="rounded-card bg-card px-4 py-4">{contents}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[72px] justify-center rounded-card bg-card px-4 py-4 active:bg-secondary"
    >
      {contents}
    </Pressable>
  );
}

export function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[44px] self-start justify-center rounded-full px-4 active:bg-secondary"
    >
      <Text weight="medium" style={{ color: colors.primary }}>{label}</Text>
    </Pressable>
  );
}