import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RifqahIcon } from "@/components/rifqah-icons";
import { FormField, PillButton, RifqahLogo, rtlRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { appConfig } from "@/lib/app-config";
import { validateSignIn } from "@/lib/auth";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { radius, useBrandColors, useThemeColors } from "@/lib/theme";

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { signIn, deleteLocalAccount } = useRifqahStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const handleSubmit = () => {
    const next = validateSignIn(email, password);
    if (next.email || next.password) {
      setErrors(next);
      return;
    }
    const result = signIn(email, password);
    if (!result.ok) {
      setErrors({ general: result.error });
      return;
    }
    setErrors({});
    router.replace(result.isAdmin ? "/admin" : "/(tabs)");
  };

  const handleQuickAdminFill = () => {
    setEmail(appConfig.defaultAdminAccount.email);
    setPassword(appConfig.defaultAdminAccount.password);
    setErrors({});
  };

  const handleForgot = () => {
    Alert.alert(strings.auth.forgotPassword, strings.auth.forgotPasswordBody, [
      { text: strings.common.cancel, style: "cancel" },
      {
        text: strings.auth.deleteAccountConfirm,
        style: "destructive",
        onPress: () => {
          deleteLocalAccount(email || undefined);
          router.replace("/sign-up");
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 22,
          paddingTop: insets.top + (Platform.OS === "ios" ? 18 : 24),
          paddingBottom: insets.bottom + 28,
          gap: 16,
        }}
      >
        <View style={{ alignItems: "center", gap: 12 }}>
          <RifqahLogo size={76} framed />
          <Text variant="title" weight="bold" style={{ textAlign: "center", color: colors.primary }}>
            {strings.auth.signInTitleFem}
          </Text>
          <Text variant="caption" style={{ textAlign: "center", color: colors.mutedForeground }}>
            أدخلي بريدكِ وكلمة المرور للمتابعة
          </Text>
        </View>

        <View
          style={{
            gap: 16,
            borderRadius: radius.hero,
            backgroundColor: colors.card,
            paddingHorizontal: 20,
            paddingVertical: 24,
          }}
        >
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
            placeholder="••••••••"
            secureTextEntry
            error={errors.password}
          />

          {errors.general ? (
            <View style={{ borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: brand.paleCoral }}>
              <Text variant="caption" weight="bold" style={{ textAlign: "right", color: colors.destructive }}>
                {errors.general}
              </Text>
            </View>
          ) : null}

          <PillButton label={strings.auth.signIn} tone="green" fullWidth onPress={handleSubmit} />

          <Pressable accessibilityRole="button" onPress={handleForgot} style={{ alignItems: "center", paddingVertical: 6 }}>
            <Text variant="caption" weight="medium" style={{ color: colors.mutedForeground }}>
              {strings.auth.forgotPassword}
            </Text>
          </Pressable>
        </View>

        {/* Admin quick-fill card */}
        <Pressable
          accessibilityRole="button"
          onPress={handleQuickAdminFill}
          style={[
            rtlRow,
            {
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: radius.card,
              paddingHorizontal: 16,
              paddingVertical: 14,
              backgroundColor: brand.paleYellow,
            },
          ]}
        >
          <View style={[rtlRow, { flex: 1, alignItems: "center", gap: 10 }]}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: "#FFFFFF",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <RifqahIcon name="shield" size={18} color="#8F6E00" strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1, alignItems: "flex-end" }}>
              <Text variant="caption" weight="bold" style={{ color: colors.foreground }}>
                دخول المشرف (اضغط للتعبئة التلقائية)
              </Text>
              <Text variant="caption" style={{ color: colors.mutedForeground, fontSize: 12 }}>
                nour@admin.com • 1234
              </Text>
            </View>
          </View>
          <RifqahIcon name="chevronLeft" size={16} color="#8F6E00" />
        </Pressable>

        <PillButton
          label={strings.auth.createNewAccount}
          tone="outline"
          fullWidth
          onPress={() => router.replace("/sign-up")}
        />
      </ScrollView>
    </View>
  );
}
