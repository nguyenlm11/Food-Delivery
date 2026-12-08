import { useRef, useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Utensils } from "lucide-react-native"
import HeroIllustration from "../../features/auth/components/hero-illustration"

export default function OtpScreen() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const email = typeof params.email === "string" ? params.email.trim() : ""
  const inputRef = useRef(null)
  const [otp, setOtp] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const error = hasSubmitted && otp.length !== 6 ? "Vui lòng nhập đủ 6 chữ số" : ""

  const handleVerify = () => {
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
          <View className="overflow-hidden bg-hero px-6 pb-5 pt-4">
            <View className="absolute -left-20 -top-28 h-64 w-64 rounded-full bg-hero-accent" />
            <View className="absolute right-[-30px] top-10 h-24 w-24 rounded-full bg-hero-highlight opacity-70" />

            <View className="flex-row items-center">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary"><Utensils size={29} strokeWidth={2.6} color="#FFFFFF" /></View>
              <Text className="ml-3 text-[21px] font-bold text-heading">Food<Text className="text-primary">ie</Text></Text>
            </View>
            <View className="mt-3 flex-row items-center gap-2">
              <View className="flex-1">
                <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 text-heading">
                  Xác thực email
                </Text>
                <Text className="mt-2 text-sm leading-5 text-muted-foreground">
                  Nhập mã gồm 6 chữ số trong email để hoàn tất đăng ký.
                </Text>
              </View>
              <View className="aspect-square w-[45%]"><HeroIllustration /></View>
            </View>
          </View>

          <View className="-mt-1 flex-grow rounded-t-[34px] bg-surface px-6 pb-4 pt-6">
            <Text className="text-sm leading-5 text-muted-foreground">Email cần xác thực</Text>
            <Text selectable className="mt-1 text-base font-semibold text-heading">{email}</Text>
            <Text className="mt-3 text-sm leading-5 text-muted-foreground">Mã OTP có hiệu lực trong 5 phút kể từ lúc được tạo.</Text>

            <Text className="mb-2 mt-6 text-base font-semibold text-foreground">Mã xác thực</Text>
            <View className="relative h-14">
              <View
                pointerEvents="none"
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                className="h-full flex-row gap-2"
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <View
                    key={index}
                    className={`h-full min-w-0 flex-1 items-center justify-center rounded-2xl border bg-input ${error ? "border-destructive" : isFocused && index === Math.min(otp.length, 5) ? "border-primary" : "border-border"}`}
                  >
                    <Text className="text-2xl font-semibold text-foreground">{otp[index] || ""}</Text>
                  </View>
                ))}
              </View>

              <TextInput
                ref={inputRef}
                value={otp}
                onChangeText={(value) => { setOtp(value.replace(/\D/g, "").slice(0, 6)) }}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                accessibilityLabel="Mã xác thực gồm 6 chữ số"
                accessibilityHint={error || "Nhập hoặc dán mã OTP từ email"}
                aria-invalid={Boolean(error)}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                caretHidden
                selection={{ start: otp.length, end: otp.length }}
                className="absolute inset-0 h-full w-full text-transparent"
              />
            </View>

            <View className=" flex-row flex-wrap items-center justify-center">
              <Text className="text-sm text-muted-foreground">Chưa nhận được mã? </Text>
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center px-1"
                onPress={() => { Keyboard.dismiss() }}
              >
                <Text className="text-sm font-semibold text-link">Gửi lại mã</Text>
              </Pressable>
            </View>

            <Pressable accessibilityRole="button" className="mt-auto h-14 items-center justify-center rounded-full bg-primary active:bg-primary-hover" onPress={handleVerify}>
              <Text className="text-base font-bold text-surface">Xác thực</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              className="mt-3 h-14 items-center justify-center rounded-full border border-border bg-surface active:bg-surface-hover"
              onPress={() => router.replace("/(auth)/login")}
            >
              <Text className="text-base font-semibold text-foreground">Về đăng nhập</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
