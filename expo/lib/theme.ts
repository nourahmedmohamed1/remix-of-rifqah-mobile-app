import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

export const typography = {
  regular: "Tajawal_400Regular",
  medium: "Tajawal_500Medium",
  bold: "Tajawal_700Bold",
} as const;

export const designIntent = "A daily Arabic learning companion, drawn from Rifqah's supplied family mark and green-and-gold screens.";
export const motionVerb = "settles";

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f9f7f0",
    foreground: "#26342f",
    card: "#ffffff",
    cardForeground: "#26342f",
    primary: "#2c5950",
    primaryForeground: "#ffffff",
    secondary: "#deebe8",
    secondaryForeground: "#26342f",
    muted: "#edebe4",
    mutedForeground: "#586b66",
    destructive: "#b83f48",
    destructiveForeground: "#ffffff",
    border: "#e4e2d9",
    input: "#ffffff",
  },
  dark: {
    background: "#13211d",
    foreground: "#f7f6ef",
    card: "#1e2e28",
    cardForeground: "#ffffff",
    primary: "#2c5950",
    primaryForeground: "#ffffff",
    secondary: "#273a34",
    secondaryForeground: "#f7f6ef",
    muted: "#23332e",
    mutedForeground: "#b8c8c2",
    destructive: "#f28482",
    destructiveForeground: "#2b1414",
    border: "#3b4b45",
    input: "#22342f",
  },
} as const;

export const brandPalette = {
  light: {
    gold: "#e3b40f",
    goldInk: "#26342f",
    paleYellow: "#faefc2",
    sage: "#87a8a0",
    paleTeal: "#deebe8",
    coral: "#f28482",
    paleCoral: "#fbdedf",
  },
  dark: {
    gold: "#f1cd49",
    goldInk: "#26342f",
    paleYellow: "#3d351d",
    sage: "#9bbab1",
    paleTeal: "#263c36",
    coral: "#f49a96",
    paleCoral: "#412d30",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

export function useBrandColors() {
  return brandPalette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
