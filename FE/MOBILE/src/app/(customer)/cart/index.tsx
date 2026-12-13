import { useState } from "react"
import { Pressable, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { router } from "expo-router"
import { ShoppingCart, Star, Trash2 } from "lucide-react-native"
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable"
import { Text } from "../../../shared/ui/text"
import ScreenHeader from "../../../shared/components/screen-header"

// NOTE(BE): mỗi quán là một Cart riêng (userId + restaurantId). Màn này gom nhiều Cart
// của cùng customer. Shape theo Cart: restaurantId, restaurantName, logoImage, itemCount, totalAmount.
interface CartGroup {
  restaurantId: string
  restaurantName: string
  logoImage: string
  rating: number
  totalReviews: number
  distance: string
  itemCount: number
  totalAmount: number
}

const MOCK_CART: CartGroup[] = [
  {
    restaurantId: "rest-1",
    restaurantName: "Gà Rán & Mì Ý - Jollibee EC Nguyễn Văn Tăng",
    logoImage: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&auto=format&fit=crop&q=80",
    rating: 4.7,
    totalReviews: 57,
    distance: "0.9 km",
    itemCount: 2,
    totalAmount: 305000,
  },
  {
    restaurantId: "rest-2",
    restaurantName: "KFC - Nguyễn Văn Tăng",
    logoImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80",
    rating: 4.8,
    totalReviews: 500,
    distance: "1.1 km",
    itemCount: 1,
    totalAmount: 119000,
  },
]

export default function CartScreen() {
  const insets = useSafeAreaInsets()
  const [groups, setGroups] = useState(MOCK_CART)

  const removeGroup = (restaurantId: string) => {
    setGroups((current) => current.filter((group) => group.restaurantId !== restaurantId))
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1">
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
              <View className="flex-row items-center gap-3 rounded-[20px] border border-border bg-muted p-3">
                <Image
                  source={{ uri: group.logoImage }}
                  style={{ width: 56, height: 56, borderRadius: 12 }}
                  contentFit="cover"
                />

                <View className="flex-1">
                  <Text numberOfLines={2} className="text-body font-extrabold text-foreground">
                    {group.restaurantName}
                  </Text>

                  <View className="mt-1 flex-row items-center gap-2">
                    <View className="flex-row items-center gap-0.5">
                      <Star size={11} color="#F97316" fill="#F97316" />
                      <Text className="text-label font-semibold text-foreground">{group.rating}</Text>
                      <Text className="text-label text-muted-foreground">({group.totalReviews})</Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      <View className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <Text className="text-label text-muted-foreground">{group.distance}</Text>
                    </View>
                  </View>
                </View>

                <View className="items-end">
                  <Text className="text-body font-extrabold text-foreground">
                    {group.totalAmount.toLocaleString("vi-VN")}đ
                  </Text>
                  <Text className="mt-0.5 text-label text-muted-foreground">
                    {group.itemCount} món
                  </Text>
                </View>
              </View>
            </ReanimatedSwipeable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
