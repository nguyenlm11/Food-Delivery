import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Eye, EyeOff, Lock } from "lucide-react-native";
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
//   POST /auth/reset-password  { email, otp, password }

const INITIAL_FORM = {
  password: "",
  confirmPassword: "",
};

const INITIAL_ERRORS: Record<keyof typeof INITIAL_FORM, string> = {
  password: "",
  confirmPassword: "",
};

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = () => {
    const nextErrors: Record<keyof typeof INITIAL_FORM, string> = {
      ...INITIAL_ERRORS,
    };

    if (!form.password.trim()) nextErrors.password = "Vui lòng nhập mật khẩu";
    else if (form.password.trim().length < 6)
      nextErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    if (!form.confirmPassword.trim())
      nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    else if (form.password.trim() !== form.confirmPassword.trim())
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp";

    setErrors(nextErrors);

    if (Object.values(nextErrors).some((error) => error)) {
      return;
    }

    setIsSubmitting(true);

    // TODO: gọi API reset-password (phase 2) với body { email, otp, password }
    setIsSubmitting(false);
    router.replace("/login");
  };

  let passwordIcon = Eye;
  if (isPasswordVisible) {
    passwordIcon = EyeOff;
  }

  let confirmPasswordIcon = Eye;
  if (isConfirmPasswordVisible) {
    confirmPasswordIcon = EyeOff;
  }

  let description =
    "Chọn một mật khẩu mới để đăng nhập lại. Mật khẩu nên có cả chữ và số.";
  if (email) {
    description = `Chọn một mật khẩu mới để đăng nhập lại với tài khoản ${email}. Mật khẩu nên có cả chữ và số.`;
  }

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
                    Đặt lại mật khẩu
                  </UIText>

                  <UIText className="text-xl text-text-secondary">
                    {description}
                  </UIText>
                </View>

                <AuthIllustration size={150} />
              </View>
            </View>

            {/* form */}
            <View className="flex-1 rounded-t-3xl bg-white px-5 pt-6">
              <ScrollView
                className="flex-1"
                contentContainerClassName="pb-12"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View className="h-16 flex-row items-center rounded-2xl bg-background-surface-tinted px-4">
                  <Icon as={Lock} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Mật khẩu mới"
                    placeholderTextColor="#A0A0A0"
                    value={form.password}
                    onChangeText={(value) => updateField("password", value)}
                    secureTextEntry={!isPasswordVisible}
                    textContentType="newPassword"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                  >
                    <Icon as={passwordIcon} size={22} color="#6C6C6E" />
                  </Button>
                </View>

                <View className="h-5 justify-center">
                  {errors.password ? (
                    <FieldError className="text-caption leading-4">
                      {errors.password}
                    </FieldError>
                  ) : null}
                </View>

                <View className="h-16 flex-row items-center rounded-2xl bg-background-surface-tinted px-4">
                  <Icon as={Lock} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Xác nhận mật khẩu"
                    placeholderTextColor="#A0A0A0"
                    value={form.confirmPassword}
                    onChangeText={(value) =>
                      updateField("confirmPassword", value)
                    }
                    secureTextEntry={!isConfirmPasswordVisible}
                    textContentType="newPassword"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={() =>
                      setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                    }
                  >
                    <Icon as={confirmPasswordIcon} size={22} color="#6C6C6E" />
                  </Button>
                </View>

                <View className="h-5 justify-center">
                  {errors.confirmPassword ? (
                    <FieldError className="text-caption leading-4">
                      {errors.confirmPassword}
                    </FieldError>
                  ) : null}
                </View>

                <Button
                  variant="default"
                  size="lg"
                  className="mb-4 h-16 rounded-2xl bg-brand-primary"
                  disabled={isSubmitting}
                  onPress={handleSubmit}
                >
                  <UIText className="text-xl font-bold text-white">
                    {isSubmitting ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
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
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  );
}
