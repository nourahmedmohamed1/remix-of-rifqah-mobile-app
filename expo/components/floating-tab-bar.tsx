import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RifqahIcon, type RifqahIconName } from "@/components/rifqah-icons";
import { useAppColorScheme, useBrandColors, useThemeColors } from "@/lib/theme";
import type { TabAction } from "./tab-action-shared";

const BAR_HEIGHT = 64;
const BAR_GAP = 14;

/** Bottom space a tab screen's scroll content needs to clear the floating capsule tab bar. */
export function useTabBarClearance(): number {
  return BAR_HEIGHT + BAR_GAP * 2;
}

function iconForRoute(routeName: string): RifqahIconName {
  if (routeName === "sheikhs") return "users";
  if (routeName === "reminders") return "bell";
  if (routeName === "account") return "user";
  return "home";
}

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: BottomTabBarProps & { action?: TabAction }) {
  const colors = useThemeColors();
  const brand = useBrandColors();
  const dark = useAppColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  const routes = state.routes.filter((r) => {
    const o = descriptors[r.key].options as {
      href?: string | null;
      tabBarItemStyle?: { display?: string };
    };
    return o.href !== null && o.tabBarItemStyle?.display !== "none";
  });

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: BAR_GAP + insets.bottom,
        alignItems: "center",
        paddingHorizontal: 16,
      }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          height: BAR_HEIGHT,
          padding: 5,
          gap: 4,
          width: "100%",
          maxWidth: 420,
          borderRadius: BAR_HEIGHT / 2,
          backgroundColor: dark ? "rgba(30,46,40,0.96)" : "rgba(255,255,255,0.96)",
          borderWidth: 1,
          borderColor: dark ? "rgba(255,255,255,0.08)" : "rgba(228,226,217,0.9)",
          ...(Platform.OS === "android"
            ? { elevation: 3 }
            : {
                shadowColor: "#1B332D",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.08,
                shadowRadius: 16,
              }),
        }}
      >
        {routes.map((route) => {
          const { options } = descriptors[route.key];
          const focused = state.routes[state.index]?.key === route.key;
          const tint = focused ? colors.primary : colors.mutedForeground;
          const label =
            typeof options.tabBarLabel === "string"
              ? options.tabBarLabel
              : (options.title ?? route.name);

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={{
                flex: 1,
                height: "100%",
                borderRadius: (BAR_HEIGHT - 10) / 2,
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                backgroundColor: focused ? brand.paleTeal : "transparent",
              }}
            >
              <RifqahIcon name={iconForRoute(route.name)} size={20} color={tint} strokeWidth={focused ? 2.2 : 1.9} />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: focused ? "Tajawal_700Bold" : "Tajawal_500Medium",
                  fontSize: 12,
                  color: tint,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
