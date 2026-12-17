import { useMemo, useState } from "react"
import { Alert, Pressable, ScrollView, TextInput, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { router, useLocalSearchParams } from "expo-router"
import { ChevronLeft, ChevronRight, MapPin, ShoppingBag } from "lucide-react-native"
import { Text } from "../../shared/ui/text"
import AppBackground from "../../shared/components/app-background"
import { formatMoney } from "../../shared/utils/format"
import { getRestaurantById } from "../../features/restaurant/data/restaurants"
import {
  checkoutLineTotal,
  getCheckoutAddresses,
  getCheckoutItems,
  getCheckoutSummary,
  getCheckoutVouchers,
  getDefaultAddress,
  getWalletBalance,
  type CheckoutPaymentMethod,
} from "../../features/customer/data/checkout"
import CheckoutAddressSheet from "../../features/customer/components/checkout-address-sheet"
import CheckoutVoucherSheet from "../../features/customer/components/checkout-voucher-sheet"

const NOTE_MAX_LENGTH = 200

// Hàng lựa chọn dạng radio cho thanh toán.
function RadioRow({
  title,
  subtitle,
  selected,
  onPress,
  right,
  accessibilityLabel,
}: {
  title: string
  subtitle?: string
  selected: boolean
  onPress: () => void
  right?: React.ReactNode
  accessibilityLabel: string
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={
        selected
          ? "flex-row items-center gap-3 rounded-[16px] border border-primary bg-hero-highlight px-3 py-2.5 active:opacity-80"
          : "flex-row items-center gap-3 rounded-[16px] border border-transparent px-3 py-2.5 active:opacity-80"
      }
    >
      <View
        className={
          selected
            ? "h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-primary"
            : "h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-border"
        }
      >
        {selected ? <View className="h-2 w-2 rounded-full bg-primary" /> : null}
      </View>

      <View className="min-w-0 flex-1">
        <Text className="text-body-sm font-bold text-foreground">{title}</Text>
        {subtitle ? (
          <Text className="mt-0.5 text-micro text-muted-foreground">{subtitle}</Text>
        ) : null}
      </View>

      {right}
    </Pressable>
  )
}

function CardHeader({ title }: { title: string }) {
  return (
    <View className="px-3">
      <Text className="text-body font-extrabold text-heading">{title}</Text>
    </View>
  )
}

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ restaurantId?: string }>()
  const restaurantId = typeof params.restaurantId === "string" ? params.restaurantId : ""

  const restaurant = getRestaurantById(restaurantId)
  const items = getCheckoutItems(restaurantId)
  const addresses = getCheckoutAddresses()
  const defaultAddress = getDefaultAddress()

  const [addressId, setAddressId] = useState(defaultAddress?._id ?? "")
  const [voucherId, setVoucherId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("CASH")
  const [note, setNote] = useState("")
  const [addressSheetVisible, setAddressSheetVisible] = useState(false)
  const [voucherSheetVisible, setVoucherSheetVisible] = useState(false)

  const summary = useMemo(
    () => getCheckoutSummary(restaurantId, voucherId ?? undefined),
    [restaurantId, voucherId],
  )
  const vouchers = useMemo(() => getCheckoutVouchers(summary.foodAmount), [summary.foodAmount])

  const selectedAddress = addresses.find((address) => address._id === addressId) ?? defaultAddress
  const selectedVoucher = vouchers.find((voucher) => voucher._id === voucherId)
  const walletBalance = getWalletBalance()
  const isWalletInsufficient = paymentMethod === "WALLET" && walletBalance < summary.totalAmount
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const handlePlaceOrder = () => {
    Alert.alert("Sắp ra mắt", "Chức năng đặt hàng đang được phát triển.")
  }

  if (!restaurant || items.length === 0) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
        <AppBackground />
        <View className="flex-row items-center px-4 py-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={8}
            onPress={() => router.back()}
            className="h-9 w-9 items-center justify-center active:opacity-70"
          >
            <ChevronLeft size={22} color="#2D211D" />
          </Pressable>
          <Text className="flex-1 text-center text-lead font-extrabold text-heading">
            Thanh toán
          </Text>
          <View className="w-9" />
        </View>

        <View className="flex-1 items-center justify-center px-8">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-muted">
            <ShoppingBag size={30} color="#756A66" />
          </View>
          <Text className="mt-4 text-subtitle font-extrabold text-heading">
            {restaurant ? "Giỏ hàng trống" : "Không tìm thấy đơn hàng"}
          </Text>
          <Text className="mt-1 text-center text-body-sm leading-5 text-muted-foreground">
            {restaurant
              ? "Thêm món vào giỏ trước khi đặt hàng."
              : "Quán này không còn trong giỏ của bạn."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            className="mt-5 rounded-full bg-primary px-6 py-3 active:opacity-70"
          >
            <Text className="text-body font-extrabold text-white">Quay lại giỏ hàng</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <AppBackground />

      <View className="flex-row items-center px-4 py-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          hitSlop={8}
          onPress={() => router.back()}
          className="h-9 w-9 items-center justify-center rounded-full active:opacity-70"
        >
          <ChevronLeft size={22} color="#2D211D" />
        </Pressable>

        <Text className="flex-1 text-center text-lead font-extrabold tracking-[-0.2px] text-heading">
          Thanh toán
        </Text>

        <View className="w-9" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap: 10,
          paddingHorizontal: 14,
          paddingTop: 2,
          paddingBottom: Math.max(insets.bottom, 12) + 96,
        }}
      >
        <View className="rounded-[20px] bg-muted p-3.5">
          <View className="flex-row items-center gap-2">
            <MapPin size={16} color="#F97316" />
            <Text className="flex-1 text-body font-extrabold text-heading">
              Địa chỉ nhận hàng
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thay đổi địa chỉ nhận hàng"
              hitSlop={8}
              onPress={() => setAddressSheetVisible(true)}
              className="flex-row items-center gap-0.5 active:opacity-70"
            >
              <Text className="text-body-sm font-bold text-primary">Thay đổi</Text>
              <ChevronRight size={14} color="#F97316" />
            </Pressable>
          </View>

          <Text className="mt-2 text-body-sm font-bold text-foreground">
            {selectedAddress?.recipientName} · {selectedAddress?.recipientPhone}
          </Text>
          <Text numberOfLines={2} className="mt-0.5 text-body-sm text-muted-foreground">
            {selectedAddress?.addressLine}
          </Text>
        </View>

        <View className="rounded-[20px] bg-muted p-3.5">
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 overflow-hidden rounded-[14px] bg-primary">
              <Image
                source={{ uri: restaurant.logoImage }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            </View>

            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="text-body-lg font-extrabold text-heading">
                {restaurant.name}
              </Text>
              <View className="mt-0.5 flex-row items-center gap-1.5">
                <View className="h-1.5 w-1.5 rounded-full bg-success" />
                <Text className="text-label font-bold text-success">Đang mở cửa</Text>
                <Text className="text-label text-muted-foreground">• 30 – 45 phút</Text>
              </View>
            </View>
          </View>

          <View className="mt-3 gap-3 border-t border-border pt-3">
            {items.map((item) => (
              <View key={item.itemId} className="flex-row gap-3">
                <Image
                  source={{ uri: item.foodImage }}
                  style={{ width: 54, height: 54, borderRadius: 12 }}
                  contentFit="cover"
                />

                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="text-body-sm font-bold text-foreground">
                    {item.foodName}
                  </Text>
                  {item.options.length > 0 ? (
                    <Text numberOfLines={1} className="mt-0.5 text-label text-muted-foreground">
                      {item.options.map((option) => option.optionName).join(" • ")}
                    </Text>
                  ) : null}
                </View>

                <View className="items-end">
                  <Text className="text-body-sm font-extrabold text-foreground">
                    {formatMoney(checkoutLineTotal(item))}
                  </Text>
                  <Text className="mt-0.5 text-label text-muted-foreground">
                    ×{item.quantity}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className="rounded-[20px] bg-muted py-3">
          <CardHeader title="Phương thức thanh toán" />

          <View className="mt-1.5">
            <RadioRow
              title="Thanh toán khi nhận hàng (COD)"
              selected={paymentMethod === "CASH"}
              onPress={() => setPaymentMethod("CASH")}
              accessibilityLabel="Thanh toán khi nhận hàng"
            />

            <RadioRow
              title="Ví Foodie / Ví điện tử"
              subtitle={`Số dư ${formatMoney(walletBalance)}`}
              selected={paymentMethod === "WALLET"}
              onPress={() => setPaymentMethod("WALLET")}
              accessibilityLabel="Thanh toán bằng ví Foodie"
            />

            {isWalletInsufficient ? (
              <Text className="mt-1 px-3 text-micro font-bold text-destructive">
                Số dư ví không đủ. Chọn COD hoặc nạp thêm tiền.
              </Text>
            ) : null}
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chọn hoặc nhập mã giảm giá"
          onPress={() => setVoucherSheetVisible(true)}
          className="flex-row items-center gap-2.5 rounded-[20px] bg-muted px-3.5 py-3.5 active:opacity-80"
        >
          <Text className="text-body font-extrabold text-primary">%</Text>
          <Text className="flex-1 text-body font-extrabold text-heading">Mã giảm giá</Text>
          <Text numberOfLines={1} className="text-body-sm text-muted-foreground">
            {selectedVoucher ? selectedVoucher.code : "Chọn hoặc nhập mã"}
          </Text>
          <ChevronRight size={15} color="#756A66" />
        </Pressable>

        <View className="rounded-[20px] bg-muted px-3.5 py-3">
          <Text className="text-body font-extrabold text-heading">Ghi chú cho quán</Text>
          <TextInput
            value={note}
            onChangeText={(text) => setNote(text.slice(0, NOTE_MAX_LENGTH))}
            multiline
            placeholder="Ví dụ: ít cay, không hành…"
            placeholderTextColor="#B8B0AD"
            className="mt-1.5 min-h-12 text-body-sm leading-5 text-foreground"
            textAlignVertical="top"
          />
          <Text className="mt-0.5 text-right text-micro text-muted-foreground">
            {note.length}/{NOTE_MAX_LENGTH}
          </Text>
        </View>

        <View className="rounded-[20px] bg-muted px-3.5 py-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-body-sm text-muted-foreground">Tạm tính ({itemCount} món)</Text>
            <Text className="text-body-sm font-bold text-foreground">
              {formatMoney(summary.foodAmount)}
            </Text>
          </View>

          <View className="mt-1.5 flex-row items-center justify-between">
            <Text className="text-body-sm text-success">Phí giao hàng</Text>
            <Text className="text-body-sm font-bold text-success">
              {summary.shipFee === 0 ? "-0đ" : formatMoney(summary.shipFee)}
            </Text>
          </View>

          {summary.discountAmount > 0 ? (
            <View className="mt-1.5 flex-row items-center justify-between">
              <Text className="text-body-sm text-muted-foreground">Giảm giá</Text>
              <Text className="text-body-sm font-bold text-success">
                -{formatMoney(summary.discountAmount)}
              </Text>
            </View>
          ) : null}

          <View className="mt-2 flex-row items-end justify-between border-t border-border pt-2">
            <Text className="text-body-lg font-extrabold text-heading">Tổng cộng</Text>
            <Text className="text-display-sm font-extrabold tracking-[-0.5px] text-primary">
              {formatMoney(summary.totalAmount)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        className="absolute inset-x-0 bottom-0 bg-background px-4 pt-2"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Đặt hàng, ${itemCount} món, ${formatMoney(summary.totalAmount)}`}
          accessibilityState={{ disabled: isWalletInsufficient }}
          disabled={isWalletInsufficient}
          onPress={handlePlaceOrder}
          className={
            isWalletInsufficient
              ? "h-[52px] items-center justify-center rounded-full bg-primary-disabled"
              : "h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          }
          style={
            isWalletInsufficient
              ? undefined
              : {
                shadowColor: "#F97316",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.28,
                shadowRadius: 14,
                elevation: 8,
              }
          }
        >
          <Text className="text-body-lg font-extrabold text-white">
            Đặt hàng ({itemCount} món)
          </Text>
        </Pressable>
      </View>

      <CheckoutAddressSheet
        visible={addressSheetVisible}
        addresses={addresses}
        selectedId={addressId}
        bottomInset={insets.bottom}
        onSelect={(id) => {
          setAddressId(id)
          setAddressSheetVisible(false)
        }}
        onClose={() => setAddressSheetVisible(false)}
      />

      <CheckoutVoucherSheet
        visible={voucherSheetVisible}
        vouchers={vouchers}
        selectedId={voucherId}
        bottomInset={insets.bottom}
        onSelect={(id) => {
          setVoucherId(id)
          setVoucherSheetVisible(false)
        }}
        onClose={() => setVoucherSheetVisible(false)}
      />
    </SafeAreaView>
  )
}
