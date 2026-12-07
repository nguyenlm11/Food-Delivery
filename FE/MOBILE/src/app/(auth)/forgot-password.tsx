import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Mail } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AuthIllustration from "@/components/common/AuthIllustration";
import AuthBackground from "@/components/common/AuthBackground";
import BrandLogo from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/common/Field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text as UIText } from "@/components/ui/text";

// BE contract:
//   POST /auth/forget-password  { email }

const INITIAL_FORM = {
  email: "",
};

const INITIAL_ERRORS: Record<keyof typeof INITIAL_FORM, string> = {
  email: "",
};

export default function ForgotPasswordScreen() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = () => {
    const nextErrors: Record<keyof typeof INITIAL_FORM, string> = {
      ...INITIAL_ERRORS,
    };

    if (!form.email.trim()) nextErrors.email = "Vui lòng nhập email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      nextErrors.email = "Email không hợp lệ";

    setErrors(nextErrors);

    if (Object.values(nextErrors).some((error) => error)) {
      return;
    }

    setIsSubmitting(true);

    // TODO: gọi API forget-password (phase 2) với body { email }
    setIsSubmitting(false);
    router.push({
      pathname: "/otp",
      params: { email: form.email.trim(), flow: "reset" },
    });
  };

  return (
    <AuthBackground>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View className="flex-1">
            <View className="px-5 pt-4">
              <BrandLogo />

              <View className="mt-3 flex-row items-start justify-between">
                <View className="flex-1 gap-2 pr-3 pt-3">
                  <UIText className="text-5xl font-extrabold leading-[54px] text-text-strong">
                    Quên mật khẩu
                  </UIText>

                  <UIText className="text-xl text-text-secondary">
                    Nhập email của bạn, chúng tôi sẽ gửi mã xác thực để bạn đặt
                    lại mật khẩu trong vài phút.
                  </UIText>
                </View>

                <AuthIllustration size={150} />
              </View>
            </View>

            {/* form */}
            <View className="flex-1 rounded-t-3xl bg-white px-5 pt-6">
              <ScrollView
                className="flex-1"
                contentContainerClassName="flex-grow pb-12"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View className="h-16 flex-row items-center rounded-2xl bg-background-surface-tinted px-4">
                  <Icon as={Mail} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Nhập email của bạn"
                    placeholderTextColor="#A0A0A0"
                    value={form.email}
                    onChangeText={(value) => updateField("email", value)}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View className="h-5 justify-center">
                  {errors.email ? (
                    <FieldError className="text-caption leading-4">
                      {errors.email}
                    </FieldError>
                  ) : null}
                </View>

                <View className="flex-1 justify-end">
                  <Button
                    variant="default"
                    size="lg"
                    className="mb-4 h-16 rounded-2xl bg-brand-primary"
                    disabled={isSubmitting}
                    onPress={handleSubmit}
                  >
                    <UIText className="text-xl font-bold text-white">
                      {isSubmitting ? "Đang gửi..." : "Gửi mã xác thực"}
                    </UIText>
                  </Button>

                  <Button
                    variant="ghost"
                    size="default"
                    className="h-10 self-center px-0"
                    onPress={() => router.replace("/login")}
                  >
                    <UIText className="text-base font-semibold text-text-link">
                      Quay lại đăng nhập
                    </UIText>
                  </Button>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  );
}
