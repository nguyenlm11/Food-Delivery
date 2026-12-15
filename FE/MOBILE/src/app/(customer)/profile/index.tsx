import { Alert, Pressable, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import Animated from "react-native-reanimated"
import { ChevronRight, type LucideIcon } from "lucide-react-native"
import { Text } from "../../../shared/ui/text"
import ScreenHeader from "../../../shared/components/screen-header"
import AppBackground from "../../../shared/components/app-background"
import { useCustomerTabScroll } from "../../../features/customer/components/customer-tab-visibility"

const openComingSoon = () => {
  Alert.alert("Sắp ra mắt", "Tính năng này đang được phát triển.")
}

const confirmLogout = () => {
  Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất khỏi tài khoản?", [
    { text: "Hủy", style: "cancel" },
    {
      text: "Đăng xuất",
      style: "destructive",
      onPress: () => router.replace("/(auth)/login"),
    },
  ])
}

const sections = [
  {
    title: "Ưu đãi và tiết kiệm",
    items: [
      { label: "Ví Foodie", value: "0đ", onPress: openComingSoon },
      { label: "Voucher của tôi", badge: "Mới", onPress: openComingSoon },
    ],
  },
  {
    title: "Tổng quan",
    items: [
      { label: "Đơn hàng của tôi", onPress: () => router.navigate("/(customer)/orders") },
      { label: "Món yêu thích", onPress: () => router.navigate("/(customer)/favorites") },
      { label: "Phương thức thanh toán", onPress: openComingSoon },
      { label: "Địa chỉ giao hàng", onPress: openComingSoon },
      { label: "Cài đặt", onPress: openComingSoon },
      { label: "Ngôn ngữ", value: "Tiếng Việt", onPress: openComingSoon },
    ],
  },
]

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const scrollHandler = useCustomerTabScroll()

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <AppBackground />
      <ScreenHeader title="Tài khoản" showBack={false} />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 88 + Math.max(insets.bottom, 8) + 20 }}
      >
        {/* Khối nhận diện nhỏ: avatar chữ + số điện thoại */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chỉnh sửa thông tin cá nhân"
          onPress={openComingSoon}
          className="mx-2 mt-3 flex-row items-center gap-3 rounded-[20px] border border-border bg-muted p-4 active:opacity-60"
        >
          <View className="h-14 w-14 items-center justify-center rounded-full bg-primary">
            <Text className="text-display-sm font-extrabold text-white">K</Text>
          </View>

          <View className="min-w-0 flex-1">
            <Text className="text-body-lg font-bold text-foreground">Khách hàng</Text>
            <Text className="mt-0.5 text-body-sm text-muted-foreground">
              Chưa cập nhật số điện thoại
            </Text>
          </View>

          <ChevronRight size={20} color="#756A66" />
        </Pressable>

        {sections.map((section) => (
          <View key={section.title} className="mt-4 mx-2 rounded-[20px] border border-border bg-muted px-4 py-2">
            <Text className="mt-2 mb-1 text-section font-extrabold text-foreground">
              {section.title}
            </Text>

            {section.items.map((item) => (
              <Row
                key={item.label}
                label={item.label}
                value={item.value}
                onPress={item.onPress}
              />
            ))}
          </View>
        ))}

        <View className="mt-4 mx-2 rounded-[20px] border border-border bg-muted px-4 py-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đăng xuất"
            onPress={confirmLogout}
            className="py-3 active:opacity-50"
          >
            <Text className="text-body-lg font-semibold text-destructive">Đăng xuất</Text>
          </Pressable>

          <Text className="pb-2 text-caption text-subtle-foreground">
            Foodie · Phiên bản 1.0.0
          </Text>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  )
}

// Một dòng phẳng: nhãn trái, giá trị / badge / chevron phải.
function Row({ label, value, badge, onPress }: {
  label: string
  value?: string
  badge?: string
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      className="h-14 flex-row items-center gap-3 border-t border-border active:bg-muted"
    >
      <Text numberOfLines={1} className="min-w-0 flex-1 text-body-lg font-medium text-foreground">
        {label}
      </Text>

      {badge ? (
        <Text className="text-body-sm font-bold text-destructive">{badge}</Text>
      ) : null}

      {value ? (
        <Text numberOfLines={1} className="text-subtitle text-muted-foreground">
          {value}
        </Text>
      ) : null}

      <ChevronRight size={20} color="#756A66" />
    </Pressable>
  )
}
