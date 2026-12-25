import { router } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FormField, PillButton, RifqahLogo } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { validateSignUp } from "@/lib/auth";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { useBrandColors, useThemeColors } from "@/lib/theme";

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { signUp } = useRifqahStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<"woman" | "man">("woman");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; general?: string }>({});

  const handleSubmit = () => {
    const next = validateSignUp(name, email, password);
    if (next.name || next.email || next.password) {
      setErrors(next);
      return;
    }
    const result = signUp(name, email, password, gender);
    if (!result.ok) {
      setErrors({ general: result.error });
      return;
    }
    setErrors({});
    router.replace("/(tabs)");
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 22,
          paddingTop: insets.top + (Platform.OS === "ios" ? 18 : 26),
          paddingBottom: insets.bottom + 28,
          gap: 16,
        }}
      >
        <View className="items-center gap-3">
          <RifqahLogo size={76} />
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: brand.paleYellow }}>
            <Text variant="caption" weight="bold" style={{ color: colors.foreground }}>
              {strings.common.testVersion}
            </Text>
          </View>
          <Text variant="title" weight="bold" className="text-center" style={{ color: colors.primary }}>
            {gender === "man" ? strings.auth.signUpTitleMasc : strings.auth.signUpTitleFem}
          </Text>
        </View>

        <View className="gap-4 rounded-hero bg-card px-5 py-6">
          <FormField
            label={strings.auth.name}
            value={name}
            onChangeText={setName}
            placeholder="الاسم الكامل"
            error={errors.name}
          />
          <FormField
            label={strings.auth.email}
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email}
          />
          <FormField
            label={strings.auth.password}
            value={password}
            onChangeText={setPassword}
            placeholder="٨ أحرف على الأقل"
            secureTextEntry
            error={errors.password}
          />

          <View className="gap-2">
            <Text weight="medium" className="text-right">
              {strings.auth.iam}
            </Text>
            <View className="flex-row-reverse gap-3">
              {(["woman", "man"] as const).map((option) => {
                const active = gender === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    onPress={() => setGender(option)}
                    className="min-h-[46px] flex-1 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: active ? colors.primary : brand.paleTeal,
                    }}
                  >
                    <Text
                      weight="bold"
                      style={{ color: active ? colors.primaryForeground : colors.foreground }}
                    >
                      {option === "woman" ? strings.auth.woman : strings.auth.man}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text variant="caption" className="text-right leading-[20px] text-muted-foreground">
            {strings.auth.signUpNote}
          </Text>

          {errors.general ? (
            <View className="rounded-card px-4 py-3" style={{ backgroundColor: brand.paleCoral }}>
              <Text variant="caption" weight="medium" className="text-right" style={{ color: colors.destructive }}>
                {errors.general}
              </Text>
            </View>
          ) : null}

          <PillButton label={strings.auth.createAccount} tone="green" fullWidth onPress={handleSubmit} />
        </View>

        <View className="items-center gap-2 pt-1">
          <PillButton
            label={strings.auth.signIn}
            tone="outline"
            fullWidth
            onPress={() => router.replace("/sign-in")}
          />
        </View>
      </ScrollView>
    </View>
  );
}
