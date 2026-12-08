import { useRef, useState } from "react"
import { router } from "expo-router"
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Eye, EyeOff, LockKeyhole, Mail, Utensils } from "lucide-react-native"
import GoogleIcon from "../../features/auth/components/google-icon"
import HeroIllustration from "../../features/auth/components/hero-illustration"
import FormField from "../../shared/components/form-field"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginScreen() {
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const emailError = hasSubmitted && !emailPattern.test(email.trim())
    ? email.trim() ? "Email chưa đúng định dạng" : "Vui lòng nhập email" : ""
  const passwordError = hasSubmitted && password.length < 6
    ? password ? "Mật khẩu cần ít nhất 6 ký tự" : "Vui lòng nhập mật khẩu" : ""

  const handleSubmit = () => {
    setHasSubmitted(true)
    Keyboard.dismiss()
  }


  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-grow">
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
                <View className="z-10 flex-1">
                  <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 text-heading">
                    Chào mừng trở lại!
                  </Text>
                  <Text className="mt-2 text-sm leading-5 text-muted-foreground">
                    Đăng nhập để tiếp tục khám phá món ngon.
                  </Text>
                </View>
                <View className="aspect-square w-[45%]"><HeroIllustration /></View>
              </View>
            </View>

            <View className="-mt-1 grow-[0.65] rounded-t-[34px] bg-surface px-6 pb-4 pt-5">
              <View className="gap-1">
                <FormField
                  ref={emailRef}
                  label="Email"
                  icon={Mail}
                  error={emailError}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoCorrect={false}
                  onChangeText={setEmail}
                  placeholder="Nhập email của bạn"
                  value={email}
                />

                <FormField
                  ref={passwordRef}
                  label="Mật khẩu"
                  icon={LockKeyhole}
                  error={passwordError}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setPassword}
                  placeholder="Nhập mật khẩu"
                  secureTextEntry={!showPassword}
                  value={password}
                  trailing={
                    <Pressable
                      accessibilityLabel={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      accessibilityRole="button"
                      className="h-11 w-11 items-center justify-center"
                      onPress={() => setShowPassword((value) => !value)}
                    >
                      {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
                    </Pressable>
                  }
                />
              </View>

              <Pressable
                accessibilityRole="button"
                className="mt-1 min-h-11 ml-auto items-end justify-center"
                onPress={() => router.push("/(auth)/forgot-password")}
              >
                <Text className="text-sm font-semibold text-link">Quên mật khẩu?</Text>
              </Pressable>

              <Pressable
                accessibilityLabel="Đăng nhập"
                accessibilityRole="button"
                className="mt-1 h-14 items-center justify-center rounded-full bg-primary active:bg-primary-hover"
                onPress={handleSubmit}
              >
                <Text className="text-base font-bold text-surface">Đăng nhập</Text>
              </Pressable>

              <View className="mb-4 mt-4 flex-row items-center">
                <View className="h-px flex-1 bg-border" />
                <Text className="mx-4 text-sm font-medium text-subtle-foreground">HOẶC</Text>
                <View className="h-px flex-1 bg-border" />
              </View>

              <Pressable
                accessibilityLabel="Tiếp tục với Google"
                accessibilityRole="button"
                className="h-14 flex-row items-center justify-center rounded-full border border-border bg-surface active:bg-surface-hover"
              >
                <GoogleIcon />
                <Text className="ml-3 text-base font-semibold text-foreground">Tiếp tục với Google</Text>
              </Pressable>

              <View className="mt-2 flex-row flex-wrap items-center justify-center">
                <Text className="text-base text-muted-foreground">Chưa có tài khoản? </Text>
                <Pressable
                  accessibilityRole="button"
                  className="min-h-11 justify-center"
                  onPress={() => router.replace("/(auth)/register")}
                >
                  <Text className="text-base font-semibold text-link">Đăng ký</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
