
import { useState } from "react"
import { router, useLocalSearchParams } from "expo-router"
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Utensils } from "lucide-react-native"
import { Text } from "../../shared/ui/text"
import { Button } from "../../shared/ui/button"
import { Input } from "../../shared/ui/input"
import { Label } from "../../shared/ui/label"

export default function OtpScreen() {
  const params = useLocalSearchParams()
  const email = typeof params.email === "string" ? params.email.trim() : ""
  const [otp, setOtp] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)

  const error = hasSubmitted && otp.length !== 6 ? "Vui lòng nhập đủ 6 chữ số" : ""

  const handleVerify = () => {
    setHasSubmitted(true)
    Keyboard.dismiss()
    router.replace("/(auth)/login")
  }

  return (
    <SafeAreaView className="flex-1 bg-primary" edges={["top", "bottom"]}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1">
            <View className="items-center justify-center px-6" style={{ flexGrow: 0.85, minHeight: 190 }}>
              <View className="mb-3 h-[62px] w-[62px] items-center justify-center rounded-[22px] bg-white/15">
                <Utensils size={34} color="#FFFFFF" strokeWidth={2} />
              </View>

              <Text className="text-[36px] font-extrabold tracking-tight text-white">Foodie</Text>
              <Text className="mt-1 text-xs font-semibold tracking-[2.5px] text-white/85">GOOD FOOD, GOOD MOOD</Text>
              <Text className="mt-4 text-center text-[15px] font-medium text-white">Xác thực tài khoản của bạn</Text>
            </View>

            <View className="rounded-t-[34px] bg-surface px-6 pb-5 pt-7" style={{ flexGrow: 1.65, minHeight: 400 }}>
              <View className="flex-1">
                <View>
                  <Text className="text-[25px] font-extrabold text-heading">Xác thực email</Text>
                  <Text className="mt-1 text-sm leading-5 text-muted-foreground">
                    Nhập mã gồm 6 chữ số được gửi đến {email}.
                  </Text>
                </View>

                <View className="mt-7">
                  <Label htmlFor="registration-otp" className="mb-2.5 text-sm font-semibold text-foreground">
                    Mã xác thực
                  </Label>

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
                          className={`h-full min-w-0 flex-1 items-center justify-center rounded-2xl border ${error ? "border-destructive" : isFocused && index === Math.min(otp.length, 5) ? "border-primary" : "border-border"}`}
                        >
                          <Text className="text-2xl font-semibold text-foreground">
                            {otp[index] || ""}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <Input
                      id="registration-otp"
                      value={otp}
                      onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))}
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
                      className="absolute inset-0 h-full w-full rounded-none border-0 bg-transparent p-0 text-transparent shadow-none placeholder:text-transparent selection:text-transparent"
                    />
                  </View>

                  <Text className="ml-4 mt-1.5 min-h-4 text-xs text-destructive">{error}</Text>
                </View>

                <View className="mt-1 flex-row flex-wrap items-center justify-center">
                  <Text className="text-sm text-muted-foreground">Chưa nhận được mã?</Text>
                  <Pressable
                    accessibilityRole="button"
                    className="ml-1 min-h-11 justify-center"
                    onPress={() => Keyboard.dismiss()}
                  >
                    <Text className="text-sm font-semibold text-primary">Gửi lại mã</Text>
                  </Pressable>
                </View>

                <View className="mt-auto gap-3 pt-6">
                  <Button className="h-[56px] rounded-full" onPress={handleVerify}>
                    <Text className="text-base font-bold text-white">Xác thực</Text>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-[56px] rounded-full"
                    onPress={() => router.replace("/(auth)/login")}
                  >
                    <Text className="text-base font-semibold">Về đăng nhập</Text>
                  </Button>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
