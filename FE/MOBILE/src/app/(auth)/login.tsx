import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AuthBackground from "@/components/common/AuthBackground";
import AuthIllustration from "@/components/common/AuthIllustration";
import BrandLogo from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/common/Field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import GoogleIcon from "@/components/common/GoogleIcon";
import { Text as UIText } from "@/components/ui/text";

const INITIAL_FORM = {
  email: "",
  password: "",
};

const INITIAL_ERRORS: Record<keyof typeof INITIAL_FORM, string> = {
  email: "",
  password: "",
};

export default function LoginScreen() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleLogin = () => {
    const nextErrors: Record<keyof typeof INITIAL_FORM, string> = {
      ...INITIAL_ERRORS,
    };

    if (!form.email.trim()) nextErrors.email = "Vui lòng nhập email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      nextErrors.email = "Email không hợp lệ";
    if (!form.password.trim()) nextErrors.password = "Vui lòng nhập mật khẩu";

    setErrors(nextErrors);

    if (Object.values(nextErrors).some((error) => error)) {
      return;
    }

    setIsSubmitting(true);

    // TODO: gọi API login (phase 2)
    setIsSubmitting(false);
    router.replace("/home");
  };

  let passwordIcon = Eye;
  if (isPasswordVisible) {
    passwordIcon = EyeOff;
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
                    Đăng nhập
                  </UIText>

                  <UIText className="text-xl text-text-secondary">
                    Đăng nhập để xem đơn hàng, theo dõi tài xế và khám phá những
                    món ngon gần bạn nhất.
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

                <View className="h-16 flex-row items-center rounded-2xl bg-background-surface-tinted px-4">
                  <Icon as={Lock} size={22} color="#6C6C6E" />
                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor="#A0A0A0"
                    value={form.password}
                    onChangeText={(value) => updateField("password", value)}
                    secureTextEntry={!isPasswordVisible}
                    textContentType="password"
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

                <Button
                  variant="ghost"
                  size="default"
                  className="mb-4 h-10 self-end px-0"
                  onPress={() => router.push("/forgot-password")}
                >
                  <UIText className="text-base font-semibold text-text-link">
                    Quên mật khẩu?
                  </UIText>
                </Button>

                <Button
                  variant="default"
                  size="lg"
                  className="mb-6 h-16 rounded-2xl bg-brand-primary"
                  disabled={isSubmitting}
                  onPress={handleLogin}
                >
                  <UIText className="text-xl font-bold text-white">
                    {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
                  </UIText>
                </Button>

                <View className="mb-6 flex-row items-center">
                  <View className="h-px flex-1 bg-border-default" />
                  <UIText className="mx-3 text-base text-text-muted">
                    Hoặc
                  </UIText>
                  <View className="h-px flex-1 bg-border-default" />
                </View>

                <Button
                  variant="outline"
                  size="lg"
                  className="mb-6 h-14 rounded-2xl border-border-subtle bg-white"
                  onPress={() => { }}
                >
                  <GoogleIcon size={22} />
                  <UIText className="text-lg font-semibold text-text-primary">
                    Đăng nhập với Google
                  </UIText>
                </Button>

                <View className="flex-row flex-wrap items-center justify-center gap-1">
                  <UIText className="text-base text-text-muted">
                    Chưa có tài khoản?
                  </UIText>

                  <Button
                    variant="ghost"
                    size="default"
                    className="h-9 px-1"
                    onPress={() => router.push("/register")}
                  >
                    <UIText className="text-base font-bold text-brand-primary">
                      Đăng ký ngay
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
