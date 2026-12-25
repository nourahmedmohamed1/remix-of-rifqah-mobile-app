import { router } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, DotListRow } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { strings } from "@/lib/strings-ar";

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 28,
          gap: 14,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text variant="title" weight="bold" className="text-right">
          {strings.account.privacy}
        </Text>
        <Text className="text-right text-muted-foreground">ما يحفظه التطبيق وسبب حفظه:</Text>

        <DotListRow
          title="الحساب التجريبي"
          detail="يُحفظ الاسم والبريد ونوع الحساب على هاتفكِ فقط، مع تشفير كلمة المرور وعدم حفظها كنص صريح."
          tone="gold"
        />
        <DotListRow
          title="الدروس والملاحظات"
          detail="تحفظ المحفوظات، قوائم التشغيل، ملاحظات الدروس، وآخر موضع استماع محليًا داخل التطبيق."
          tone="sage"
        />
        <DotListRow
          title="التذكيرات والإعدادات"
          detail="تُحفظ المدينة، تعديل التاريخ الهجري، حجم الخط، والوضع الليلي لضبط تجربتكِ دون إنترنت."
          tone="sage"
        />
        <DotListRow
          title="قسم النساء والأطفال"
          detail="لا يُخزَّن رابط القناة الخاصة داخل التطبيق. ويُحفظ رمز الوالدين مشفّرًا على الهاتف فقط."
          tone="coral"
        />
      </ScrollView>
    </View>
  );
}
