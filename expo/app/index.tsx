import { Redirect } from "expo-router";
import { View } from "react-native";

import { RifqahLogo } from "@/components/rifqah-ui";
import { useRifqahStore } from "@/lib/store";

export default function IndexGate() {
  const { ready, hasSeenCover, profile, isAdmin } = useRifqahStore();

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <RifqahLogo size={92} framed />
      </View>
    );
  }

  if (!hasSeenCover) {
    return <Redirect href="/cover" />;
  }

  if (!profile) {
    return <Redirect href="/sign-in" />;
  }

  if (isAdmin) {
    return <Redirect href="/admin" />;
  }

  return <Redirect href="/(tabs)" />;
}
