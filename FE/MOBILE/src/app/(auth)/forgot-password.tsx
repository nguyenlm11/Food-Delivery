import { useRef, useState } from "react"
import { router } from "expo-router"
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Mail, Utensils } from "lucide-react-native"
import HeroIllustration from "../../features/auth/components/hero-illustration"
import FormField from "../../shared/components/form-field"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordScreen() {
  const emailRef = useRef(null)
  const [email, setEmail] = useState("")
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const emailError = hasSubmitted && !emailPattern.test(email.trim())
    ? email.trim() ? "Email chưa đúng định dạng" : "Vui lòng nhập email" : ""

  const handleSubmit = () => {
    setHasSubmitted(true)
    Keyboard.dismiss()
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="grow-[0.35] justify-center overflow-hidden bg-hero px-6 pb-5 pt-4">
            <View className="absolute -left-20 -top-28 h-64 w-64 rounded-full bg-hero-accent" />
            <View className="absolute right-[-30px] top-10 h-24 w-24 rounded-full bg-hero-highlight opacity-70" />

            <View className="flex-row items-center">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary">
                <Utensils size={29} strokeWidth={2.6} color="#FFFFFF" />
              </View>
              <Text className="ml-3 text-[21px] font-bold text-heading">
                Food<Text className="text-primary">ie</Text>
              </Text>
            </View>

            <View className="mt-3 flex-row items-center gap-2">
              <View className="flex-1">
                <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 text-heading">
                  Quên mật khẩu?
                </Text>
                <Text className="mt-2 text-sm leading-5 text-muted-foreground">
                  Nhập email đã đăng ký để nhận mã đặt lại mật khẩu.
                </Text>
              </View>
              <View className="aspect-square w-[45%]"><HeroIllustration /></View>
            </View>
          </View>

          <View className="-mt-1 grow-[0.65] rounded-t-[34px] bg-surface px-6 pb-4 pt-5">
            <FormField
              ref={emailRef}
              label="Email"
              icon={Mail}
              placeholder="Nhập email của bạn"
              value={email}
              error={emailError}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View className="mt-auto pt-4">
              <Pressable
                accessibilityRole="button"
                className="h-14 items-center justify-center rounded-full bg-primary active:bg-primary-hover"
                onPress={handleSubmit}
              >
                <Text className="text-base font-bold text-surface">Gửi mã xác thực</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                className="mt-2 h-14 items-center justify-center rounded-full border border-border bg-surface active:bg-surface-hover"
                onPress={() => router.replace("/(auth)/login")}
              >
                <Text className="text-base font-semibold text-foreground">Về đăng nhập</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
