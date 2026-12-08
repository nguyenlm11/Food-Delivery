import { useEffect, useRef, useState } from "react"
import { useRouter } from "expo-router"
import { ActivityIndicator, BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { CalendarDays, Eye, EyeOff, LockKeyhole, Mail, MapPin, Phone, UserRound, Utensils } from "lucide-react-native"
import HeroIllustration from "../../features/auth/components/hero-illustration"
import FormField from "../../shared/components/form-field"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidBirthday(value: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false

  const [day, month, year] = value.split("/").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export default function RegisterScreen() {
  const router = useRouter()
  const scrollRef = useRef<any>(null)
  const inputRefs = useRef<any>([])
  const fieldOffsets = useRef<number[]>([])
  const formOffset = useRef(0)
  const [step, setStep] = useState(1)
  const [accountSubmitted, setAccountSubmitted] = useState(false)
  const [personalSubmitted, setPersonalSubmitted] = useState(false)
  const [fullname, setFullname] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [birthday, setBirthday] = useState("")
  const [address, setAddress] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting] = useState(false)

  const accountErrors = [
    fullname.trim() ? "" : "Vui lòng nhập họ và tên",
    !email.trim() ? "Vui lòng nhập email" : !emailPattern.test(email.trim()) ? "Email chưa đúng định dạng" : "",
    phone.trim() ? "" : "Vui lòng nhập số điện thoại",
    !password ? "Vui lòng nhập mật khẩu" : password.length < 6 ? "Mật khẩu cần ít nhất 6 ký tự" : "",
    !confirmPassword ? "Vui lòng xác nhận mật khẩu" : confirmPassword !== password ? "Mật khẩu xác nhận chưa khớp" : "",
  ]
  const personalErrors = [
    !birthday ? "Vui lòng nhập ngày sinh" : !isValidBirthday(birthday) ? "Ngày sinh chưa hợp lệ (DD/MM/YYYY)" : "",
    address.trim() ? "" : "Vui lòng nhập địa chỉ",
  ]

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (step === 2) scrollRef.current?.scrollTo({ y: formOffset.current, animated: false })
    })
    return () => cancelAnimationFrame(frame)
  }, [step])

  useEffect(() => {
    if (step !== 2) return

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      Keyboard.dismiss()
      setStep(1)
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: formOffset.current, animated: false }))
      return true
    })
    return () => subscription.remove()
  }, [step])

  const focusField = (index: number) => {
    inputRefs.current[index]?.focus()
    scrollRef.current?.scrollTo({
      y: Math.max(0, formOffset.current + (fieldOffsets.current[index] ?? 0) - 16),
      animated: true,
    })
  }


  const goBack = () => {
    Keyboard.dismiss()
    setStep(1)
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: formOffset.current, animated: false }))
  }


  const handleContinue = () => {
    setAccountSubmitted(true)
    setEmail(email.trim())
    Keyboard.dismiss()
    setStep(2)
  }

  const handleCreateAccount = () => {
    if (isSubmitting) return
    setPersonalSubmitted(true)
    Keyboard.dismiss()
    router.replace("/(auth)/otp")
  }


  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          ref={scrollRef}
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
                <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 text-heading">Tạo tài khoản mới</Text>
                <Text className="mt-2 text-sm leading-5 text-muted-foreground">Cùng Foodie khám phá những món ngon mỗi ngày.</Text>
              </View>
              <View className="aspect-square w-[45%]">
                <HeroIllustration />
              </View>
            </View>
          </View>

          <View onLayout={(event) => { formOffset.current = event.nativeEvent.layout.y }} className="-mt-1 flex-grow rounded-t-[34px] bg-surface px-6 pb-4 pt-5">
            {step === 1 ? (
              <>
                <View onLayout={(event) => { fieldOffsets.current[0] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[0] = node }}
                    label="Họ và tên" icon={UserRound} placeholder="Nhập họ và tên"
                    value={fullname} onChangeText={setFullname}
                    error={accountSubmitted ? accountErrors[0] : ""}
                    autoCapitalize="words" autoCorrect={false}
                    onFocus={() => focusField(0)} />
                </View>

                <View className="mt-1" onLayout={(event) => { fieldOffsets.current[1] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[1] = node }}
                    label="Email" icon={Mail} placeholder="Nhập email của bạn"
                    value={email} onChangeText={setEmail} onBlur={() => setEmail((value) => value.trim())}
                    error={accountSubmitted ? accountErrors[1] : ""}
                    keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                    onFocus={() => focusField(1)} />
                </View>

                <View className="mt-1" onLayout={(event) => { fieldOffsets.current[2] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[2] = node }}
                    label="Số điện thoại" icon={Phone} placeholder="Nhập số điện thoại"
                    value={phone} onChangeText={setPhone}
                    error={accountSubmitted ? accountErrors[2] : ""}
                    keyboardType="phone-pad" autoCorrect={false}
                    onFocus={() => focusField(2)} />
                </View>

                <View className="mt-1" onLayout={(event) => { fieldOffsets.current[3] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[3] = node }}
                    label="Mật khẩu" icon={LockKeyhole} placeholder="Ít nhất 6 ký tự"
                    value={password} onChangeText={setPassword}
                    error={accountSubmitted ? accountErrors[3] : ""}
                    autoCapitalize="none" autoCorrect={false}
                    secureTextEntry={!showPassword}
                    onFocus={() => focusField(3)} trailing={
                      <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} className="h-11 w-11 items-center justify-center" onPress={() => setShowPassword((value) => !value)}>
                        {showPassword ? <EyeOff size={21} color="#756A66" /> : <Eye size={21} color="#756A66" />}
                      </Pressable>
                    }
                  />
                </View>

                <View className="mt-1" onLayout={(event) => { fieldOffsets.current[4] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[4] = node }}
                    label="Xác nhận mật khẩu" icon={LockKeyhole} placeholder="Nhập lại mật khẩu"
                    value={confirmPassword} onChangeText={setConfirmPassword}
                    error={accountSubmitted ? accountErrors[4] : ""}
                    autoCapitalize="none" autoCorrect={false}
                    secureTextEntry={!showConfirmPassword}
                    onFocus={() => focusField(4)} trailing={
                      <Pressable accessibilityRole="button" accessibilityLabel={showConfirmPassword ? "Ẩn mật khẩu xác nhận" : "Hiện mật khẩu xác nhận"} className="h-11 w-11 items-center justify-center" onPress={() => setShowConfirmPassword((value) => !value)}>
                        {showConfirmPassword ? <EyeOff size={21} color="#756A66" /> : <Eye size={21} color="#756A66" />}
                      </Pressable>
                    }
                  />
                </View>

                <Pressable accessibilityRole="button" className="mt-2 h-14 items-center justify-center rounded-full bg-primary active:bg-primary-hover" onPress={handleContinue}>
                  <Text className="text-base font-bold text-surface">Tiếp tục</Text>
                </Pressable>

                <View className="mt-2 flex-row flex-wrap items-center justify-center">
                  <Text className="text-base text-muted-foreground">Bạn đã có tài khoản? </Text>
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-11 justify-center"
                    onPress={() => router.replace("/(auth)/login")}
                  >
                    <Text className="text-base font-semibold text-link">Đăng nhập</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <View onLayout={(event) => { fieldOffsets.current[5] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[5] = node }}
                    label="Ngày sinh" icon={CalendarDays} placeholder="DD/MM/YYYY"
                    value={birthday}
                    onChangeText={setBirthday}
                    error={personalSubmitted ? personalErrors[0] : ""}
                    accessibilityHint="Nhập ngày, tháng, năm theo định dạng DD/MM/YYYY"
                    keyboardType="numbers-and-punctuation" autoCorrect={false}
                    editable={!isSubmitting}
                    onFocus={() => focusField(5)} />
                </View>

                <View className="mt-1" onLayout={(event) => { fieldOffsets.current[6] = event.nativeEvent.layout.y }}>
                  <FormField
                    ref={(node) => { inputRefs.current[6] = node }}
                    label="Địa chỉ giao hàng ban đầu" icon={MapPin} placeholder="Nhập địa chỉ đầy đủ"
                    value={address}
                    onChangeText={setAddress}
                    error={personalSubmitted ? personalErrors[1] : ""}
                    autoCorrect={false}
                    editable={!isSubmitting}
                    onFocus={() => focusField(6)} />
                </View>

                <Text className="mt-1 text-sm leading-5 text-muted-foreground">
                  Gồm số nhà, tên đường và khu vực. Địa chỉ này sẽ được lưu làm địa chỉ mặc định.
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
                  disabled={isSubmitting}
                  className={`mt-auto h-14 flex-row items-center justify-center gap-2 rounded-full ${isSubmitting ? "bg-primary-disabled" : "bg-primary active:bg-primary-hover"}`}
                  onPress={handleCreateAccount}
                >
                  {isSubmitting ? <ActivityIndicator /> : null}
                  <Text className="text-base font-bold text-surface">{isSubmitting ? "Đang tạo tài khoản…" : "Tạo tài khoản"}</Text>
                </Pressable>

                <Pressable accessibilityRole="button" accessibilityState={{ disabled: isSubmitting }} disabled={isSubmitting} className="mt-3 h-14 items-center justify-center rounded-full border border-border bg-surface active:bg-surface-hover" onPress={goBack}>
                  <Text className="text-base font-semibold text-foreground">Quay lại</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
