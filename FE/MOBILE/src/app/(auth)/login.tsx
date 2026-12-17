
import { useRef, useState } from "react"
import { Keyboard, Pressable, Text, TextInput, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { Eye, EyeOff, LockKeyhole, Mail, Utensils } from "lucide-react-native"
import GoogleIcon from "../../features/auth/components/google-icon"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginScreen() {
  const emailRef = useRef<any>(null)
  const passwordRef = useRef<any>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const emailError = hasSubmitted
    ? !email.trim()
      ? "Vui lòng nhập email"
      : !emailPattern.test(email.trim())
        ? "Email chưa đúng định dạng"
        : ""
    : ""

  const passwordError = hasSubmitted
    ? !password
      ? "Vui lòng nhập mật khẩu"
      : password.length < 6
        ? "Mật khẩu cần ít nhất 6 ký tự"
        : ""
    : ""

  const handleSubmit = () => {
    setHasSubmitted(true)
    Keyboard.dismiss()
    const emailIsValid = emailPattern.test(email.trim())
    const passwordIsValid = password.length >= 6
    if (emailIsValid && passwordIsValid) {
      router.replace("/(customer)/home")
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
          <Text className="mt-4 text-center text-subtitle font-medium text-white">Chào mừng bạn trở lại!</Text>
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
            enabled
          >
            <View className="flex-1">
              <View>
                <Text className="text-display font-extrabold text-heading">
                  Đăng nhập
                </Text>

                <Text className="mt-1 text-body leading-5 text-muted-foreground">
                  Nhập thông tin để tiếp tục khám phá món ngon.
                </Text>
              </View>

              <View className="mt-7">
                <Text className="mb-2.5 text-body font-semibold text-foreground">
                  Địa chỉ Email
                </Text>

                <Pressable
                  onPress={() => emailRef.current?.focus()}
                  className={`h-[56px] flex-row items-center rounded-full border px-4 ${emailError ? "border-destructive" : "border-border"}`}
                >
                  <Mail size={19} color="#9CA3AF" />
                  <TextInput
                    ref={emailRef}
                    className="ml-3 flex-1 text-body text-foreground"
                    placeholder="Nhập địa chỉ email"
                    placeholderTextColor="#A1A1AA"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                  />
                </Pressable>

                <Text className="ml-4 mt-1.5 min-h-4 text-caption text-destructive">
                  {emailError}
                </Text>
              </View>

              <View className="mt-3">
                <Text className="mb-2.5 text-body font-semibold text-foreground">
                  Mật khẩu
                </Text>
                <Pressable
                  onPress={() => passwordRef.current?.focus()}
                  className={`h-[56px] flex-row items-center rounded-full border px-4 ${passwordError ? "border-destructive" : "border-border"}`}
                >
                  <LockKeyhole size={19} color="#9CA3AF" />
                  <TextInput
                    ref={passwordRef}
                    className="ml-3 flex-1 text-body text-foreground"
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor="#A1A1AA"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                  />

                  <Pressable
                    hitSlop={10}
                    accessibilityRole="button"
                    onPress={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? (
                      <EyeOff size={19} color="#9CA3AF" />
                    ) : (
                      <Eye size={19} color="#9CA3AF" />
                    )}
                  </Pressable>
                </Pressable>

                <Text className="ml-4 mt-1.5 min-h-4 text-caption text-destructive">
                  {passwordError}
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                className="mt-1 ml-auto min-h-10 items-end justify-center"
                onPress={() => router.push("/(auth)/forgot-password")}
              >
                <Text className="text-body font-semibold text-primary">
                  Quên mật khẩu?
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đăng nhập"
                className="mt-4 h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80"
                onPress={handleSubmit}
              >
                <Text className="text-body font-bold text-white">
                  Đăng nhập
                </Text>
              </Pressable>

              <View className="my-6 flex-row items-center">
                <View className="h-px flex-1 bg-border" />
                <Text className="mx-4 text-caption font-medium text-muted-foreground">
                  HOẶC ĐĂNG NHẬP VỚI
                </Text>
                <View className="h-px flex-1 bg-border" />
              </View>

              {/* SOCIAL LOGIN */}
              <View className="flex-row items-center justify-center gap-6">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Tiếp tục với Facebook"
                  className="h-12 w-12 items-center justify-center rounded-full border border-border bg-surface"
                >
                  <Text className="text-display-md font-extrabold text-[#1877F2]">
                    f
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Tiếp tục với Google"
                  className="h-12 w-12 items-center justify-center rounded-full border border-border bg-surface"
                >
                  <GoogleIcon />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Tiếp tục với X"
                  className="h-12 w-12 items-center justify-center rounded-full border border-border bg-surface"
                >
                  <Text className="text-section font-bold text-foreground">
                    X
                  </Text>
                </Pressable>
              </View>

              <View className="mt-auto flex-row flex-wrap items-center justify-center pt-7">
                <Text className="text-body text-muted-foreground">
                  Chưa có tài khoản?
                </Text>

                <Pressable
                  accessibilityRole="button"
                  className="ml-1 min-h-11 justify-center"
                  onPress={() => router.replace("/(auth)/register")}
                >
                  <Text className="text-body font-bold text-primary">
                    Đăng ký ngay
                  </Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAwareScrollView>
        </View>
      </View>
    </SafeAreaView>
  )
}
