import { Tabs } from "expo-router/js-tabs";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { tabAccent, tabs } from "@/lib/tabs";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: tabAccent }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
          }}
        />
      ))}
    </Tabs>
  );
}
