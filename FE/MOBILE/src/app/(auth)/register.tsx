import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Calendar, Eye, EyeOff, Lock, Mail, MapPin, Phone, User } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AuthIllustration from "@/components/common/AuthIllustration";
import AuthBackground from "@/components/common/AuthBackground";
import BrandLogo from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/common/Field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text as UIText } from "@/components/ui/text";

// Body theo BE `CreateCustomerBody`:
// { fullname, email, birthday, phone, password, address: { addressLine, longitude, latitude } }

const INITIAL_FORM = {
  fullname: "",
  email: "",
  phone: "",
  birthday: "",
  address: "",
  password: "",
  confirmPassword: "",
};

const INITIAL_ERRORS: Record<keyof typeof INITIAL_FORM, string> = {
  fullname: "",
  email: "",
  phone: "",
  birthday: "",
  address: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterScreen() {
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

  const handleRegister = () => {
    const nextErrors: Record<keyof typeof INITIAL_FORM, string> = {
      ...INITIAL_ERRORS,
    };

    if (!form.fullname.trim()) nextErrors.fullname = "Vui lòng nhập họ và tên";
    if (!form.email.trim()) nextErrors.email = "Vui lòng nhập email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      nextErrors.email = "Email không hợp lệ";
    if (!form.phone.trim()) nextErrors.phone = "Vui lòng nhập số điện thoại";
    else if (!/^0\d{9}$/.test(form.phone.trim()))
      nextErrors.phone = "Số điện thoại không hợp lệ";
    if (!form.birthday.trim()) nextErrors.birthday = "Vui lòng nhập ngày sinh";
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.birthday.trim()))
      nextErrors.birthday = "Ngày sinh phải có định dạng YYYY-MM-DD";
    if (!form.address.trim()) nextErrors.address = "Vui lòng nhập địa chỉ";
    if (!form.password.trim()) nextErrors.password = "Vui lòng nhập mật khẩu";
    else if (form.password.trim().length < 6)
      nextErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    if (!form.confirmPassword.trim())
      nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    else if (form.password.trim() !== form.confirmPassword.trim())
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp";

    setErrors(nextErrors);

    // if (Object.values(nextErrors).some((error) => error)) {
    //   return;
    // }

    setIsSubmitting(true);

    // TODO: gọi API register (phase 2) với body:
    // { fullname, email, birthday, phone, password,
    //   address: { addressLine, longitude, latitude } }
    setIsSubmitting(false);
    router.push({ pathname: "/otp", params: { email: form.email.trim() } });
  };

  let passwordIcon = Eye;
  if (isPasswordVisible) {
    passwordIcon = EyeOff;
  }

  let confirmPasswordIcon = Eye;
  if (isConfirmPasswordVisible) {
    confirmPasswordIcon = EyeOff;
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
                    Đăng ký
                  </UIText>

                  <UIText className="text-xl text-text-secondary">
                    Tạo tài khoản để lưu địa chỉ giao hàng, nhận ưu đãi riêng và
                    đặt món nhanh hơn mỗi lần đói.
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
                  <Icon as={User} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Họ và tên"
                    placeholderTextColor="#A0A0A0"
                    value={form.fullname}
                    onChangeText={(value) => updateField("fullname", value)}
                    textContentType="name"
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                </View>

                <View className="h-5 justify-center">
                  {errors.fullname ? (
                    <FieldError className="text-caption leading-4">
                      {errors.fullname}
                    </FieldError>
                  ) : null}
                </View>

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
                  <Icon as={Phone} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Số điện thoại"
                    placeholderTextColor="#A0A0A0"
                    value={form.phone}
                    onChangeText={(value) => updateField("phone", value)}
                    keyboardType="phone-pad"
                    textContentType="telephoneNumber"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={10}
                  />
                </View>

                <View className="h-5 justify-center">
                  {errors.phone ? (
                    <FieldError className="text-caption leading-4">
                      {errors.phone}
                    </FieldError>
                  ) : null}
                </View>

                <View className="h-16 flex-row items-center rounded-2xl bg-background-surface-tinted px-4">
                  <Icon as={Calendar} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Ngày sinh (YYYY-MM-DD)"
                    placeholderTextColor="#A0A0A0"
                    value={form.birthday}
                    onChangeText={(value) => updateField("birthday", value)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={10}
                  />
                </View>

                <View className="h-5 justify-center">
                  {errors.birthday ? (
                    <FieldError className="text-caption leading-4">
                      {errors.birthday}
                    </FieldError>
                  ) : null}
                </View>

                <View className="h-16 flex-row items-center rounded-2xl bg-background-surface-tinted px-4">
                  <Icon as={MapPin} size={22} color="#6C6C6E" />

                  <Input
                    className="h-full flex-1 border-0 bg-transparent px-3 py-0 text-lg text-text-primary shadow-none rounded-none"
                    placeholder="Địa chỉ"
                    placeholderTextColor="#A0A0A0"
                    value={form.address}
                    onChangeText={(value) => updateField("address", value)}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View className="h-5 justify-center">
                  {errors.address ? (
                    <FieldError className="text-caption leading-4">
                      {errors.address}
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
                  onPress={handleRegister}
                >
                  <UIText className="text-xl font-bold text-white">
                    {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
                  </UIText>
                </Button>

                <View className="flex-row flex-wrap items-center justify-center gap-1">
                  <UIText className="text-base text-text-muted">
                    Đã có tài khoản?
                  </UIText>

                  <Button
                    variant="ghost"
                    size="default"
                    className="h-9 px-1"
                    onPress={() => router.replace("/login")}
                  >
                    <UIText className="text-base font-bold text-brand-primary">
                      Đăng nhập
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
