import { useState } from "react"
import { Pressable, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { router, useLocalSearchParams } from "expo-router"
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable"
import { ChevronLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react-native"
import { Text } from "../../shared/ui/text"
import AppBackground from "../../shared/components/app-background"
import { formatMoney } from "../../shared/utils/format"

// NOTE(BE): mỗi quán là một Cart riêng (userId + restaurantId). Màn này là chi tiết của
// MỘT Cart. Shape bám model BE: CartItem (foodId, quantity, price, optionsKey) và
// CartItemOption (groupName, optionName, priceAdjustment). Cart có totalItemCount, totalPrice.

interface CartItemOption {
  groupName: string
  optionName: string
  priceAdjustment: number
}

interface CartItem {
  itemId: string
  foodName: string
  foodImage: string
  unitPrice: number
  quantity: number
  options: CartItemOption[]
}

const MOCK_CART_ITEMS: CartItem[] = [
  {
    itemId: "ci-1",
    foodName: "Pizza Hải Sản",
    foodImage: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&auto=format&fit=crop&q=80",
    unitPrice: 189000,
    quantity: 1,
    options: [
      { groupName: "Size", optionName: "Size L", priceAdjustment: 0 },
      { groupName: "Đế", optionName: "Đế mỏng", priceAdjustment: 0 },
      { groupName: "Thêm", optionName: "Phô mai", priceAdjustment: 20000 },
    ],
  },
  {
    itemId: "ci-2",
    foodName: "Pizza Nấm",
    foodImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80",
    unitPrice: 149000,
    quantity: 1,
    options: [
      { groupName: "Size", optionName: "Size M", priceAdjustment: 0 },
      { groupName: "Đế", optionName: "Đế dày", priceAdjustment: 0 },
    ],
  },
  {
    itemId: "ci-3",
    foodName: "Trà Sữa Trân Châu",
    foodImage: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
    unitPrice: 35000,
    quantity: 1,
    options: [
      { groupName: "Size", optionName: "Size M", priceAdjustment: 0 },
      { groupName: "Đường", optionName: "Ít đường", priceAdjustment: 0 },
    ],
  },
]

// Đơn giá thực của một dòng = giá món + tổng chênh lệch của các option đã chọn.
const lineUnitPrice = (item: CartItem) =>
  item.unitPrice + item.options.reduce((sum, option) => sum + option.priceAdjustment, 0)

const countItems = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0)

const totalPrice = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + lineUnitPrice(item) * item.quantity, 0)

export default function CartDetailScreen() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ restaurantId?: string }>()
  const restaurantId = typeof params.restaurantId === "string" ? params.restaurantId : ""

  const [items, setItems] = useState(MOCK_CART_ITEMS)

  const changeQuantity = (itemId: string, delta: number) => {
    setItems((current) =>
      current.map((item) => {
        if (item.itemId !== itemId) return item
        const nextQuantity = Math.max(1, item.quantity + delta)
        return { ...item, quantity: nextQuantity }
      }),
    )
  }

  const removeItem = (itemId: string) => {
    setItems((current) => current.filter((item) => item.itemId !== itemId))
  }

  const itemCount = countItems(items)
  const total = totalPrice(items)
  const isEmpty = items.length === 0

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <AppBackground />
      {/* Header: back trái, title giữa, xoá toàn bộ cart phải */}
      <View className="flex-row items-center px-4 py-4">
        <View className="w-9 items-start">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={8}
            onPress={() => router.back()}
            className="h-8 w-8 items-center justify-center rounded-full bg-muted active:opacity-70"
          >
            <ChevronLeft size={20} color="#2D211D" />
          </Pressable>
        </View>

        <Text numberOfLines={1} className="flex-1 text-center text-lead font-extrabold text-foreground">
          Giỏ hàng
        </Text>

        <View className="w-9 items-end">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Xoá toàn bộ giỏ hàng"
            hitSlop={8}
            disabled={isEmpty}
            onPress={() => setItems([])}
            className="h-8 w-8 items-center justify-center active:opacity-70"
          >
            <Trash2 size={20} color={isEmpty ? "#B8B0AD" : "#2D211D"} />
          </Pressable>
        </View>
      </View>

      {isEmpty ? (
        <View className="flex-1 items-center justify-center px-6">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-muted">
            <ShoppingBag size={32} color="#756A66" />
          </View>
          <Text className="mt-4 text-subtitle font-bold text-foreground">Giỏ hàng trống</Text>
          <Text className="mt-1 text-center text-body-sm text-muted-foreground">
            Thêm món từ quán yêu thích để bắt đầu đặt hàng.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            className="mt-5 rounded-full bg-primary px-6 py-3 active:opacity-70"
          >
            <Text className="text-body font-bold text-white">Khám phá quán</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: 12,
              paddingHorizontal: 8,
              paddingTop: 8,
              paddingBottom: 16,
            }}
          >
            {items.map((item) => {
              const unitPrice = lineUnitPrice(item)
              const mainOptions = item.options

              return (
                <ReanimatedSwipeable
                  key={item.itemId}
                  friction={2}
                  rightThreshold={40}
                  overshootRight={false}
                  containerStyle={{ borderRadius: 20, overflow: "hidden" }}
                  renderRightActions={() => (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Xoá ${item.foodName} khỏi giỏ`}
                      onPress={() => removeItem(item.itemId)}
                      className="w-20 items-center justify-center bg-destructive active:opacity-70"
                    >
                      <Trash2 size={20} color="#FFFFFF" />
                    </Pressable>
                  )}
                >
                  <View className="bg-muted p-3">
                    <View className="flex-row gap-3">
                      <Image
                        source={{ uri: item.foodImage }}
                        style={{ width: 72, height: 72, borderRadius: 12 }}
                        contentFit="cover"
                      />

                      <View className="min-w-0 flex-1">
                        <View className="flex-row items-start justify-between gap-2">
                          <Text numberOfLines={2} className="min-w-0 flex-1 text-body font-bold text-foreground">
                            {item.foodName}
                          </Text>
                          <Text className="text-body font-bold text-primary">
                            {formatMoney(unitPrice * item.quantity)}
                          </Text>
                        </View>

                        {mainOptions.length > 0 ? (
                          <Text numberOfLines={1} className="mt-0.5 text-label text-muted-foreground">
                            {mainOptions.map((option) => option.optionName).join(" · ")}
                          </Text>
                        ) : null}

                        <View className="mt-2 flex-row items-center justify-between">
                          <Text className="text-body-sm font-extrabold text-primary">
                            {formatMoney(unitPrice)}
                          </Text>

                          <View className="flex-row items-center gap-2">
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Giảm số lượng ${item.foodName}`}
                              disabled={item.quantity <= 1}
                              onPress={() => changeQuantity(item.itemId, -1)}
                              className={
                                item.quantity <= 1
                                  ? "h-7 w-7 items-center justify-center rounded-full bg-border"
                                  : "h-7 w-7 items-center justify-center rounded-full bg-surface active:opacity-70"
                              }
                            >
                              <Minus
                                size={14}
                                color={item.quantity <= 1 ? "#B8B0AD" : "#2D211D"}
                                strokeWidth={2.5}
                              />
                            </Pressable>

                            <Text className="min-w-5 text-center text-body-sm font-bold text-foreground">
                              {item.quantity}
                            </Text>

                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Tăng số lượng ${item.foodName}`}
                              onPress={() => changeQuantity(item.itemId, 1)}
                              className="h-7 w-7 items-center justify-center rounded-full bg-surface active:opacity-70"
                            >
                              <Plus size={14} color="#2D211D" strokeWidth={2.5} />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                </ReanimatedSwipeable>
              )
            })}
          </ScrollView>

          {/* Đáy: 2 nút hành động, cố định */}
          <View
            className="flex-row gap-3 px-3 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thêm món"
              onPress={() =>
                restaurantId
                  ? router.push({
                      pathname: "/restaurant/[restaurantId]",
                      params: { restaurantId },
                    })
                  : router.back()
              }
              className="h-12 flex-1 flex-row items-center justify-center gap-2 rounded-full border border-primary bg-transparent active:opacity-70"
            >
              <ShoppingBag size={17} color="#F97316" />
              <Text className="text-body font-bold text-primary">Thêm món</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Đặt hàng, ${formatMoney(total)}`}
              onPress={() =>
                restaurantId
                  ? router.push({
                      pathname: "/checkout/[restaurantId]",
                      params: { restaurantId },
                    })
                  : router.back()
              }
              className="h-12 flex-[1.2] items-center justify-center rounded-full bg-primary active:opacity-70"
            >
              <Text className="text-body font-bold text-white">
                Đặt hàng ({itemCount}) · {formatMoney(total)}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  )
}
