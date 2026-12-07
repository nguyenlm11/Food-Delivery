import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import AuthIllustration from "@/components/common/AuthIllustration";
import AuthBackground from "@/components/common/AuthBackground";
import BrandLogo from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Text as UIText } from "@/components/ui/text";

// BE contract:
//   POST /auth/verify-otp  { email, otp }
//   POST /auth/resend-otp  { email }
// OTP gồm 6 chữ số, hạn 5 phút, tối đa 5 lần nhập sai.

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const { email, flow } = useLocalSearchParams<{
    email?: string;
    flow?: string;
  }>();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timer = setTimeout(
      () => setSecondsLeft((current) => current - 1),
      1000,
    );
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  const activeIndex = Math.min(otp.length, OTP_LENGTH - 1);

  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, "").slice(0, OTP_LENGTH));
    setError("");
  };

  const handleVerify = () => {
    if (!otp) {
      setError("Vui lòng nhập mã xác thực");
      return;
    }

    if (otp.length !== OTP_LENGTH) {
      setError("Mã xác thực gồm 6 chữ số");
      return;
    }

    setIsSubmitting(true);

    // TODO: gọi API verify-otp (phase 2) với body { email, otp }
    setIsSubmitting(false);

    if (flow === "reset") {
      router.push({ pathname: "/reset-password", params: { email } });
      return;
    }

    router.replace("/login");
  };

  const handleResend = () => {
    if (secondsLeft > 0) {
      return;
    }

    setSecondsLeft(60);
    setOtp("");
    setError("");

    // TODO: gọi API resend-otp (phase 2) với body { email }
  };

  const digits = otp.padEnd(OTP_LENGTH, " ").split("");

  let resendLabel = "Gửi lại";
  if (secondsLeft > 0) {
    resendLabel = `Gửi lại (${secondsLeft}s)`;
  }

  let description =
    "Mã xác thực gồm 6 chữ số, chúng tôi vừa gửi về email của bạn.";
  if (email) {
    description = `Mã xác thực gồm 6 chữ số, chúng tôi vừa gửi về ${email}.`;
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
                    Xác thực OTP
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
                <View className="relative mb-2">
                  <Pressable
                    className="flex-row justify-between gap-2"
                    onPress={() => inputRef.current?.focus()}
                  >
                    {digits.map((digit, index) => (
                      <View
                        key={index}
                        className={`h-16 flex-1 items-center justify-center rounded-2xl border-2 ${
                          index === activeIndex
                            ? "border-brand-primary bg-brand-primary-soft"
                            : "border-transparent bg-background-surface-tinted"
                        }`}
                      >
                        <UIText className="text-2xl font-bold text-text-strong">
                          {digit.trim() ? digit : " "}
                        </UIText>
                      </View>
                    ))}
                  </Pressable>

                  <TextInput
                    ref={inputRef}
                    className="absolute inset-0 opacity-0"
                    value={otp}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    maxLength={OTP_LENGTH}
                    autoFocus
                  />
                </View>

                <View className="h-6 justify-center">
                  {error ? (
                    <FieldError className="text-caption leading-4">
                      {error}
                    </FieldError>
                  ) : null}
                </View>

                <Button
                  variant="default"
                  size="lg"
                  className="mb-4 mt-2 h-16 rounded-2xl bg-brand-primary"
                  disabled={isSubmitting}
                  onPress={handleVerify}
                >
                  <UIText className="text-xl font-bold text-white">
                    {isSubmitting ? "Đang xác nhận..." : "Xác nhận"}
                  </UIText>
                </Button>

                <View className="flex-row items-center justify-center gap-2">
                  <UIText className="text-base text-text-muted">
                    Không nhận được mã?
                  </UIText>

                  <Button
                    variant="ghost"
                    size="default"
                    className="h-9 px-1"
                    disabled={secondsLeft > 0}
                    onPress={handleResend}
                  >
                    <UIText className="text-base font-bold text-brand-primary">
                      {resendLabel}
                    </UIText>
                  </Button>
                </View>

                <Button
                  variant="ghost"
                  size="default"
                  className="mt-2 h-10 self-center px-0"
                  onPress={() => router.replace("/login")}
                >
                  <UIText className="text-base font-semibold text-text-link">
                    Đổi tài khoản khác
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
