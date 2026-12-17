import { useState } from "react"
import { Pressable, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { router, type Href } from "expo-router"
import { ChevronRight, Clock, MapPin, ShoppingCart, Star, Trash2 } from "lucide-react-native"
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable"
import { Text } from "../../shared/ui/text"
import ScreenHeader from "../../shared/components/screen-header"
import AppBackground from "../../shared/components/app-background"
import { formatMoney } from "../../shared/utils/format"
import { getRestaurantById } from "../../features/restaurant/data/restaurants"

// NOTE(BE): mỗi quán là một Cart riêng (userId + restaurantId). Màn này gom nhiều Cart
// của cùng customer. Shape theo Cart: restaurantId, restaurantName, logoImage, itemCount, totalAmount.
// Các field phụ (address, openTime, closeTime, isOpen, previewItems) lấy từ Restaurant và CartItem.
interface CartGroup {
  restaurantId: string
  restaurantName: string
  logoImage: string
  rating: number
  totalReviews: number
  distance: string
  address: string
  openTime: string
  closeTime: string
  isOpen: boolean
  itemCount: number
  totalAmount: number
  previewItems: string[]
}

const MOCK_CART: CartGroup[] = [
  {
    restaurantId: "rest-1",
    restaurantName: getRestaurantById("rest-1")?.name ?? "",
    logoImage: getRestaurantById("rest-1")?.logoImage ?? "",
    rating: getRestaurantById("rest-1")?.rating ?? 0,
    totalReviews: getRestaurantById("rest-1")?.totalReviews ?? 0,
    distance: getRestaurantById("rest-1")?.distance ?? "",
    address: getRestaurantById("rest-1")?.address ?? "",
    openTime: getRestaurantById("rest-1")?.openTime ?? "",
    closeTime: getRestaurantById("rest-1")?.closeTime ?? "",
    isOpen: true,
    itemCount: 2,
    totalAmount: 305000,
    previewItems: ["Cơm tấm sườn bì chả", "Trà sữa trân châu"],
  },
  {
    restaurantId: "rest-2",
    restaurantName: getRestaurantById("rest-2")?.name ?? "",
    logoImage: getRestaurantById("rest-2")?.logoImage ?? "",
    rating: getRestaurantById("rest-2")?.rating ?? 0,
    totalReviews: getRestaurantById("rest-2")?.totalReviews ?? 0,
    distance: getRestaurantById("rest-2")?.distance ?? "",
    address: getRestaurantById("rest-2")?.address ?? "",
    openTime: getRestaurantById("rest-2")?.openTime ?? "",
    closeTime: getRestaurantById("rest-2")?.closeTime ?? "",
    isOpen: false,
    itemCount: 1,
    totalAmount: 119000,
    previewItems: ["Burger bò phô mai"],
  },
]

export default function CartScreen() {
  const insets = useSafeAreaInsets()
  const [groups, setGroups] = useState(MOCK_CART)

  const removeGroup = (restaurantId: string) => {
    setGroups((current) => current.filter((group) => group.restaurantId !== restaurantId))
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <AppBackground />
      <ScreenHeader title="Giỏ hàng" />

      {groups.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-muted">
            <ShoppingCart size={32} color="#756A66" />
          </View>
          <Text className="mt-4 text-subtitle font-bold text-foreground">Giỏ hàng trống</Text>
          <Text className="mt-1 text-center text-body-sm text-muted-foreground">
            Thêm món từ quán yêu thích để bắt đầu đặt hàng.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/home")}
            className="mt-5 rounded-full bg-primary px-6 py-3 active:opacity-70"
          >
            <Text className="text-body font-bold text-white">Khám phá quán</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            gap: 12,
            paddingHorizontal: 8,
            paddingTop: 16,
            paddingBottom: Math.max(insets.bottom, 12) + 16,
          }}
        >
          {groups.map((group) => (
            <ReanimatedSwipeable
              key={group.restaurantId}
              friction={2}
              rightThreshold={40}
              overshootRight={false}
              containerStyle={{ borderRadius: 20, overflow: "hidden" }}
              renderRightActions={() => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Xoá giỏ của ${group.restaurantName}`}
                  onPress={() => removeGroup(group.restaurantId)}
                  className="w-20 items-center justify-center bg-destructive active:opacity-70"
                >
                  <Trash2 size={20} color="#FFFFFF" />
                </Pressable>
              )}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Mở giỏ của ${group.restaurantName}`}
                onPress={() => router.push(`/cart/${group.restaurantId}` as Href)}
                className="gap-2.5 bg-muted p-4"
              >
                <View className="flex-row items-center gap-3">
                  <View className="h-14 w-14 overflow-hidden rounded-[14px] border border-border bg-surface">
                    <Image
                      source={{ uri: group.logoImage }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  </View>

                  <View className="min-w-0 flex-1">
                    <Text numberOfLines={2} className="text-body font-extrabold leading-5 text-foreground">
                      {group.restaurantName}
                    </Text>

                    <View className="mt-1.5 flex-row items-center gap-2">
                      <View className="flex-row items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5">
                        <Star size={10} color="#F97316" fill="#F97316" />
                        <Text className="text-micro font-bold text-primary">{group.rating}</Text>
                        <Text className="text-micro text-primary/70">({group.totalReviews})</Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <View className="h-1.5 w-1.5 rounded-full bg-primary" />
                        <Text className="text-micro text-muted-foreground">{group.distance}</Text>
                      </View>
                    </View>
                  </View>

                  <ChevronRight size={16} color="#756A66" />
                </View>

                {/* Địa chỉ + giờ mở cửa lấy từ Restaurant model */}
                <View className="flex-row items-center gap-1">
                  <MapPin size={12} color="#756A66" />
                  <Text numberOfLines={1} className="flex-1 text-label text-muted-foreground">
                    {group.address}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1.5">
                  <Clock size={12} color={group.isOpen ? "#15803D" : "#D64545"} />
                  <Text
                    className={
                      group.isOpen
                        ? "text-label font-semibold text-success"
                        : "text-label font-semibold text-destructive"
                    }
                  >
                    {group.isOpen ? "Đang mở" : "Đã đóng"} · {group.openTime} – {group.closeTime}
                  </Text>
                </View>

                {/* Tóm tắt món trong giỏ để biết đang có gì trước khi mở */}
                <View className="flex-row items-center gap-1">
                  <ShoppingCart size={12} color="#756A66" />
                  <Text numberOfLines={1} className="flex-1 text-label text-muted-foreground">
                    {group.previewItems.join(", ")}
                    {group.itemCount > group.previewItems.length
                      ? ` +${group.itemCount - group.previewItems.length} món`
                      : ""}
                  </Text>
                </View>

                <View className="mt-1 flex-row items-center justify-between border-t border-border pt-2.5">
                  <Text className="text-label text-muted-foreground">
                    {group.itemCount} món trong giỏ
                  </Text>
                  <Text className="text-subtitle font-extrabold text-primary">
                    {formatMoney(group.totalAmount)}
                  </Text>
                </View>
              </Pressable>
            </ReanimatedSwipeable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
