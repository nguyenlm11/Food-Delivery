import { useRef, useState } from "react"
import { Keyboard, Pressable, Text, TextInput, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { Mail, Utensils } from "lucide-react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordScreen() {
  const emailRef = useRef<any>(null)
  const [email, setEmail] = useState("")
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [message, setMessage] = useState("")

  const emailError = hasSubmitted
    ? !email.trim()
      ? "Vui lòng nhập email"
      : !emailPattern.test(email.trim())
        ? "Email chưa đúng định dạng"
        : ""
    : ""

  const handleSubmit = () => {
    setHasSubmitted(true)
    Keyboard.dismiss()

    if (emailPattern.test(email.trim())) {
      setMessage("Gửi mã đặt lại mật khẩu hiện chưa được kết nối.")
    } else {
      setMessage("")
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-primary" edges={["top", "bottom"]}>
      <View className="flex-1">
        <View className="h-[190px] shrink-0 items-center justify-center px-6">
          <View className="mb-3 h-[62px] w-[62px] items-center justify-center rounded-[22px] bg-white/15">
            <Utensils size={34} color="#FFFFFF" strokeWidth={2} />
          </View>

          <Text className="text-hero-sm font-extrabold tracking-tight text-white">Foodie</Text>
          <Text className="mt-1 text-caption font-semibold tracking-[2.5px] text-white/85">GOOD FOOD, GOOD MOOD</Text>
          <Text className="mt-4 text-center text-subtitle font-medium text-white">Khôi phục tài khoản!</Text>
        </View>

        <View className="min-h-0 flex-1 rounded-t-[34px] bg-surface">
          <KeyboardAwareScrollView
            className="flex-1"
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingTop: 28,
              paddingBottom: 20,
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            bottomOffset={12}
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-1">
              <View>
                <Text className="text-display font-extrabold text-heading">Quên mật khẩu?</Text>
                <Text className="mt-2 text-body leading-6 text-muted-foreground">
                  Đừng lo lắng! Hãy nhập email đã đăng ký. Chúng tôi sẽ giúp bạn khôi phục tài khoản.
                </Text>
              </View>

              <View className="mt-8">
                <Text className="mb-2.5 text-body font-semibold text-foreground">Địa chỉ Email</Text>

                <Pressable onPress={() => emailRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-4 ${emailError ? "border-destructive" : "border-border"}`}>
                  <Mail size={19} color="#9CA3AF" />
                  <TextInput ref={emailRef} className="ml-3 flex-1 text-body text-foreground" placeholder="Nhập địa chỉ email" placeholderTextColor="#A1A1AA" value={email} onChangeText={(value) => { setEmail(value); setMessage("") }} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={handleSubmit} />
                </Pressable>

                <Text className="ml-4 mt-1.5 min-h-4 text-caption text-destructive">{emailError}</Text>
              </View>

              {message ? (
                <View className="mt-3 rounded-2xl bg-muted px-4 py-3">
                  <Text className="text-body leading-5 text-muted-foreground">{message}</Text>
                </View>
              ) : null}

              <View className="mt-auto gap-3 pt-8">
                <Pressable accessibilityRole="button" className="h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80" onPress={handleSubmit}>
                  <Text className="text-body font-bold text-white">Gửi mã xác thực</Text>
                </Pressable>

                <Pressable accessibilityRole="button" className="h-[56px] flex-row items-center justify-center rounded-full border border-border bg-surface active:bg-surface-hover" onPress={() => router.replace("/(auth)/login")}>
                  <Text className="ml-2 text-body font-semibold text-foreground">Về đăng nhập</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAwareScrollView>
        </View>
      </View>
    </SafeAreaView >
  )
}
