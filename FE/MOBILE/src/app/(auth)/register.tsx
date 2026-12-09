
import { useRef, useState } from "react"
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { CalendarDays, Eye, EyeOff, LockKeyhole, Mail, MapPin, Phone, UserRound, Utensils } from "lucide-react-native"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterScreen() {
  const fullnameRef = useRef<any>(null)
  const emailRef = useRef<any>(null)
  const phoneRef = useRef<any>(null)
  const passwordRef = useRef<any>(null)
  const confirmPasswordRef = useRef<any>(null)
  const birthdayRef = useRef<any>(null)
  const addressRef = useRef<any>(null)

  const [fullname, setFullname] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [birthday, setBirthday] = useState("")
  const [address, setAddress] = useState("")

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)

  const birthdayParts = birthday.split("/")
  const day = Number(birthdayParts[0])
  const month = Number(birthdayParts[1])
  const year = Number(birthdayParts[2])
  const parsedBirthdayDate = new Date(year, month - 1, day)

  const birthdayValid =
    birthdayParts.length === 3 &&
    /^\d{2}\/\d{2}\/\d{4}$/.test(birthday) &&
    parsedBirthdayDate.getDate() === day &&
    parsedBirthdayDate.getMonth() === month - 1 &&
    parsedBirthdayDate.getFullYear() === year

  const errors = {
    fullname: !fullname.trim() ? "Vui lòng nhập họ và tên" : "",
    email: !email.trim()
      ? "Vui lòng nhập email"
      : !emailPattern.test(email.trim())
        ? "Email chưa đúng định dạng"
        : "",
    phone: !phone.trim() ? "Vui lòng nhập số điện thoại" : "",
    password: !password
      ? "Vui lòng nhập mật khẩu"
      : password.length < 6
        ? "Mật khẩu phải có ít nhất 6 ký tự"
        : "",
    confirmPassword: !confirmPassword
      ? "Vui lòng xác nhận mật khẩu"
      : confirmPassword !== password
        ? "Mật khẩu xác nhận không khớp"
        : "",
    birthday: !birthday.trim()
      ? "Vui lòng nhập ngày sinh"
      : !birthdayValid
        ? "Ngày sinh không hợp lệ"
        : "",
    address: !address.trim() ? "Vui lòng nhập địa chỉ giao hàng" : ""
  }

  const handleSubmit = () => {
    setHasSubmitted(true)
    Keyboard.dismiss()
    router.push({
      pathname: "/(auth)/otp",
      params: { email: email.trim() }
    })
  }

  return (
    <SafeAreaView className="flex-1 bg-primary" edges={["top", "bottom"]}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View className="flex-1">
            <View className="items-center justify-center px-6" style={{ flexGrow: 0.85, minHeight: 190 }}>
              <View className="mb-3 h-[62px] w-[62px] items-center justify-center rounded-[22px] bg-white/15">
                <Utensils size={34} color="#FFFFFF" strokeWidth={2} />
              </View>

              <Text className="text-[36px] font-extrabold tracking-tight text-white">Foodie</Text>
              <Text className="mt-1 text-xs font-semibold tracking-[2.5px] text-white/85">GOOD FOOD, GOOD MOOD</Text>
              <Text className="mt-4 text-center text-[15px] font-medium text-white">Tạo tài khoản của bạn</Text>
            </View>

            <View className="rounded-t-[34px] bg-surface px-6 pb-5 pt-7" style={{ flexGrow: 1.65, minHeight: 850 }}>
              <View className="flex-1">
                <View>
                  <Text className="text-[25px] font-extrabold text-heading">Tạo tài khoản</Text>
                  <Text className="mt-2 text-sm leading-6 text-muted-foreground">
                    Điền thông tin bên dưới để tạo tài khoản Foodie của bạn.
                  </Text>
                </View>

                <View className="mt-7 gap-4">
                  <View>
                    <Text className="mb-2.5 text-sm font-semibold text-foreground">Họ và tên</Text>
                    <Pressable onPress={() => fullnameRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-4 ${hasSubmitted && errors.fullname ? "border-destructive" : "border-border"}`}>
                      <UserRound size={19} color="#9CA3AF" />
                      <TextInput ref={fullnameRef} className="ml-3 flex-1 text-sm text-foreground" placeholder="Nhập họ và tên" placeholderTextColor="#A1A1AA" value={fullname} onChangeText={setFullname} autoCapitalize="words" onSubmitEditing={() => emailRef.current?.focus()} />
                    </Pressable>
                    <Text className="ml-4 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.fullname : ""}</Text>
                  </View>

                  <View>
                    <Text className="mb-2.5 text-sm font-semibold text-foreground">Địa chỉ Email</Text>
                    <Pressable onPress={() => emailRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-4 ${hasSubmitted && errors.email ? "border-destructive" : "border-border"}`}>
                      <Mail size={19} color="#9CA3AF" />
                      <TextInput ref={emailRef} className="ml-3 flex-1 text-sm text-foreground" placeholder="Nhập địa chỉ email" placeholderTextColor="#A1A1AA" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => addressRef.current?.focus()} />
                    </Pressable>
                    <Text className="ml-4 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.email : ""}</Text>
                  </View>

                  <View>
                    <Text className="mb-2.5 text-sm font-semibold text-foreground">Địa chỉ giao hàng</Text>
                    <Pressable onPress={() => addressRef.current?.focus()} className={`min-h-[56px] flex-row items-center rounded-[24px] border px-4 py-2 ${hasSubmitted && errors.address ? "border-destructive" : "border-border"}`}>
                      <MapPin size={19} color="#9CA3AF" />
                      <TextInput ref={addressRef} className="ml-3 flex-1 py-2 text-sm text-foreground" placeholder="Nhập địa chỉ giao hàng" placeholderTextColor="#A1A1AA" value={address} onChangeText={setAddress} multiline returnKeyType="done" onSubmitEditing={() => phoneRef.current?.focus()} />
                    </Pressable>
                    <Text className="ml-4 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.address : ""}</Text>
                  </View>

                  <View className="flex-row gap-3">
                    <View className="flex-1">
                      <Text className="mb-2.5 text-sm font-semibold text-foreground">Số điện thoại</Text>
                      <Pressable onPress={() => phoneRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-3 ${hasSubmitted && errors.phone ? "border-destructive" : "border-border"}`}>
                        <Phone size={17} color="#9CA3AF" />
                        <TextInput ref={phoneRef} className="ml-2 flex-1 text-sm text-foreground" placeholder="Số điện thoại" placeholderTextColor="#A1A1AA" value={phone} onChangeText={setPhone} returnKeyType="done" onSubmitEditing={() => birthdayRef.current?.focus()} />
                      </Pressable>
                      <Text className="ml-3 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.phone : ""}</Text>
                    </View>

                    <View className="flex-1">
                      <Text className="mb-2.5 text-sm font-semibold text-foreground">Ngày sinh</Text>
                      <Pressable onPress={() => birthdayRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-3 ${hasSubmitted && errors.birthday ? "border-destructive" : "border-border"}`}>
                        <CalendarDays size={17} color="#9CA3AF" />
                        <TextInput ref={birthdayRef} className="ml-2 flex-1 text-sm text-foreground" placeholder="DD/MM/YYYY" placeholderTextColor="#A1A1AA" value={birthday} onChangeText={setBirthday} maxLength={10} returnKeyType="done" onSubmitEditing={() => passwordRef.current?.focus()} />
                      </Pressable>
                      <Text className="ml-3 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.birthday : ""}</Text>
                    </View>
                  </View>

                  <View className="flex-row gap-3">
                    <View className="flex-1">
                      <Text className="mb-2.5 text-sm font-semibold text-foreground">Mật khẩu</Text>
                      <Pressable onPress={() => passwordRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-3 ${hasSubmitted && errors.password ? "border-destructive" : "border-border"}`}>
                        <LockKeyhole size={17} color="#9CA3AF" />
                        <TextInput ref={passwordRef} className="ml-2 flex-1 text-sm text-foreground" placeholder="Mật khẩu" placeholderTextColor="#A1A1AA" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" returnKeyType="done" onSubmitEditing={() => confirmPasswordRef.current?.focus()} />
                        <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                          {showPassword ? <EyeOff size={16} color="#9CA3AF" /> : <Eye size={16} color="#9CA3AF" />}
                        </Pressable>
                      </Pressable>
                      <Text className="ml-3 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.password : ""}</Text>
                    </View>

                    <View className="flex-1">
                      <Text className="mb-2.5 text-sm font-semibold text-foreground">Xác nhận mật khẩu</Text>
                      <Pressable onPress={() => confirmPasswordRef.current?.focus()} className={`h-[56px] flex-row items-center rounded-full border px-3 ${hasSubmitted && errors.confirmPassword ? "border-destructive" : "border-border"}`}>
                        <LockKeyhole size={17} color="#9CA3AF" />
                        <TextInput ref={confirmPasswordRef} className="ml-2 flex-1 text-sm text-foreground" placeholder="Nhập lại" placeholderTextColor="#A1A1AA" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showConfirmPassword} autoCapitalize="none" returnKeyType="done" onSubmitEditing={handleSubmit} />
                        <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)} hitSlop={8}>
                          {showConfirmPassword ? <EyeOff size={16} color="#9CA3AF" /> : <Eye size={16} color="#9CA3AF" />}
                        </Pressable>
                      </Pressable>
                      <Text className="ml-3 mt-1.5 min-h-4 text-xs text-destructive">{hasSubmitted ? errors.confirmPassword : ""}</Text>
                    </View>
                  </View>
                </View>

                <View className="pt-3">
                  <Pressable accessibilityRole="button" className="h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80" onPress={handleSubmit}>
                    <Text className="text-base font-bold text-white">Tạo tài khoản</Text>
                  </Pressable>

                  <View className="flex-row flex-wrap items-center justify-center">
                    <Text className="text-sm text-muted-foreground">Bạn đã có tài khoản?</Text>
                    <Pressable accessibilityRole="button" className="ml-1 min-h-11 justify-center" onPress={() => router.replace("/(auth)/login")}>
                      <Text className="text-sm font-bold text-primary">Đăng nhập ngay</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
