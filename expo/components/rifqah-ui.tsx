import { I18nManager, Image, Pressable, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";

import { RifqahIcon, type RifqahIconName } from "@/components/rifqah-icons";
import { Text } from "@/components/ui/Text";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";

/** Guarantees visual right-to-left row order on both English and Arabic OS locales. */
export const rtlRow: ViewStyle = {
  flexDirection: I18nManager.isRTL ? "row" : "row-reverse",
};

/** Clean flat border-based style matching the web preview (no ugly Android gray elevation boxes). */
export const cardShadow: ViewStyle = {};
export const heroShadow: ViewStyle = {};

export function RifqahLogo({ size = 72, framed = false }: { size?: number; framed?: boolean }) {
  if (!framed) {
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
  const outer = Math.round(size * 1.32);
  return (
    <View
      style={{
        width: outer,
        height: outer,
        borderRadius: outer / 2,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#E4E2D9",
      }}
    >
      <Image
        source={require("../assets/rifqah-logo.png")}
        resizeMode="contain"
        accessible
        accessibilityLabel="شعار رفقة"
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    </View>
  );
}

export function SearchAction({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        rtlRow,
        {
          minHeight: 54,
          alignItems: "center",
          justifyContent: "space-between",
          borderRadius: 999,
          borderWidth: 1,
          borderColor: brand.sage,
          backgroundColor: colors.card,
          paddingHorizontal: 18,
        },
      ]}
    >
      <View style={[rtlRow, { alignItems: "center", gap: 10 }]}>
        <RifqahIcon name="search" size={18} color={colors.mutedForeground} strokeWidth={2} />
        <Text style={{ color: colors.mutedForeground, fontSize: 15 }}>{label}</Text>
      </View>
      <RifqahIcon name="chevronLeft" size={18} color={brand.sage} />
    </Pressable>
  );
}

export function PillButton({
  label,
  onPress,
  tone = "green",
  icon,
  fullWidth = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  tone?: "green" | "gold" | "teal" | "coral" | "outline";
  icon?: RifqahIconName;
  fullWidth?: boolean;
  disabled?: boolean;
}) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  const backgroundColor =
    tone === "gold"
      ? brand.gold
      : tone === "teal"
        ? brand.paleTeal
        : tone === "coral"
          ? brand.paleCoral
          : tone === "outline"
            ? "transparent"
            : colors.primary;
  const textColor =
    tone === "gold"
      ? brand.goldInk
      : tone === "teal" || tone === "coral"
        ? colors.foreground
        : tone === "outline"
          ? colors.primary
          : colors.primaryForeground;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        rtlRow,
        {
          minHeight: 52,
          minWidth: 108,
          width: fullWidth ? "100%" : undefined,
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          borderRadius: 999,
          paddingHorizontal: 24,
          backgroundColor,
          borderWidth: tone === "outline" ? 1 : 0,
          borderColor: colors.primary,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      {icon ? <RifqahIcon name={icon} size={17} color={textColor} strokeWidth={2.2} /> : null}
      <Text weight="bold" style={{ color: textColor, fontSize: 16 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FeatureTile({
  label,
  subtitle,
  icon,
  tone,
  onPress,
}: {
  label: string;
  subtitle?: string;
  icon?: RifqahIconName;
  tone: "yellow" | "teal" | "coral";
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  const backgroundColor =
    tone === "yellow" ? brand.paleYellow : tone === "teal" ? brand.paleTeal : brand.paleCoral;
  const accentColor =
    tone === "yellow" ? "#8F6E00" : tone === "teal" ? colors.primary : "#B54846";

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 112,
        borderRadius: radius.hero,
        backgroundColor,
        paddingHorizontal: 14,
        paddingVertical: 18,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
      }}
    >
      {icon ? <RifqahIcon name={icon} size={22} color={accentColor} strokeWidth={2} /> : null}
      <Text weight="bold" style={{ color: colors.foreground, textAlign: "center", fontSize: 16 }}>
        {label}
      </Text>
      {subtitle ? (
        <Text variant="caption" style={{ color: colors.mutedForeground, textAlign: "center", fontSize: 12 }}>
          {subtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}

export function DotListRow({
  title,
  detail,
  badge,
  icon,
  tone = "sage",
  onPress,
}: {
  title: string;
  detail: string;
  badge?: string;
  icon?: RifqahIconName;
  tone?: "gold" | "sage" | "coral";
  onPress?: () => void;
}) {
  const brand = useBrandColors();
  const colors = useThemeColors();
  const dot = tone === "gold" ? brand.gold : tone === "coral" ? brand.coral : brand.sage;
  const softBg = tone === "gold" ? brand.paleYellow : tone === "coral" ? brand.paleCoral : brand.paleTeal;
  const iconColor = tone === "gold" ? "#8F6E00" : tone === "coral" ? "#B54846" : colors.primary;

  const contents = (
    <View style={[rtlRow, { alignItems: "center", gap: 12 }]}>
      {icon ? (
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: softBg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <RifqahIcon name={icon} size={18} color={iconColor} strokeWidth={2} />
        </View>
      ) : (
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: dot }} />
      )}
      <View style={{ flex: 1, alignItems: "flex-end", gap: 2 }}>
        <Text weight="bold" style={{ color: colors.foreground, textAlign: "right", fontSize: 15 }}>
          {title}
        </Text>
        <Text variant="caption" style={{ color: colors.mutedForeground, textAlign: "right", fontSize: 13 }}>
          {detail}
        </Text>
      </View>
      {badge ? (
        <View style={{ borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: softBg }}>
          <Text variant="caption" weight="bold" style={{ color: iconColor, fontSize: 11 }}>
            {badge}
          </Text>
        </View>
      ) : onPress ? (
        <RifqahIcon name="chevronLeft" size={18} color={brand.sage} />
      ) : null}
    </View>
  );

  const boxStyle: ViewStyle = {
    borderRadius: radius.card,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 15,
    minHeight: 70,
    justifyContent: "center",
  };

  if (!onPress) return <View style={boxStyle}>{contents}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={boxStyle}>
      {contents}
    </Pressable>
  );
}

export function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        rtlRow,
        {
          minHeight: 42,
          alignItems: "center",
          alignSelf: "flex-end",
          gap: 4,
          borderRadius: 999,
          paddingHorizontal: 14,
          backgroundColor: brand.paleTeal,
        },
      ]}
    >
      <RifqahIcon name="chevronRight" size={17} color={colors.primary} strokeWidth={2.2} />
      <Text weight="bold" style={{ color: colors.primary, fontSize: 14 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FilterChips<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
}) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  return (
    <View style={[rtlRow, { flexWrap: "wrap", gap: 8 }]}>
      {options.map((option) => {
        const active = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            onPress={() => onSelect(option)}
            style={{
              minHeight: 38,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              paddingHorizontal: 16,
              backgroundColor: active ? colors.primary : brand.paleTeal,
            }}
          >
            <Text
              variant="caption"
              weight="bold"
              style={{ color: active ? colors.primaryForeground : colors.foreground }}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FormField({
  label,
  error,
  multiline,
  ...inputProps
}: TextInputProps & { label: string; error?: string }) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  return (
    <View style={{ gap: 6 }}>
      <Text weight="bold" style={{ color: colors.foreground, textAlign: "right", fontSize: 14 }}>
        {label}
      </Text>
      <TextInput
        {...inputProps}
        multiline={multiline}
        textAlign="right"
        placeholderTextColor={colors.mutedForeground}
        style={[
          {
            backgroundColor: colors.card,
            color: colors.foreground,
            borderColor: error ? colors.destructive : brand.sage,
            borderWidth: 1,
            borderRadius: multiline ? 20 : 999,
            paddingHorizontal: 18,
            paddingVertical: multiline ? 14 : 12,
            minHeight: multiline ? 96 : 50,
            fontFamily: "Tajawal_400Regular",
            fontSize: 15,
            writingDirection: "rtl",
            textAlignVertical: multiline ? "top" : "center",
          },
          inputProps.style,
        ]}
      />
      {error ? (
        <Text variant="caption" style={{ color: colors.destructive, textAlign: "right" }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
