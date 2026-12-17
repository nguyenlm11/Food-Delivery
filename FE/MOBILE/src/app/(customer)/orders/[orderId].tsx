import { router, useLocalSearchParams } from "expo-router"
import { Pressable, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { Bike, Check, ChefHat, ChevronRight, ClipboardClock, Headset, MapPin, MessageCircle, Phone, ReceiptText, TriangleAlert, XCircle } from "lucide-react-native"
import { Text } from "../../../shared/ui/text"
import ScreenHeader from "../../../shared/components/screen-header"
import AppBackground from "../../../shared/components/app-background"
import { getOrderDetailById, type PaymentStatus } from "../../../features/customer/data/order-details"
import type { OrderStatus, PaymentMethod } from "../../../features/customer/data/orders"

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đang xử lý",
  DELIVERING: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
}

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  WALLET: "Ví điện tử",
  CASH: "Tiền mặt",
}

const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  FAILED: "Thanh toán thất bại",
  REFUNDED: "Đã hoàn tiền",
}

// 4 bước tiến trình theo status BE. PENDING/CANCELLED chưa vào tiến trình -> mọi bước mờ.
const TIMELINE_STEPS: { label: string; icon: typeof Check }[] = [
  { label: "Đã xác nhận", icon: Check },
  { label: "Đang chuẩn bị", icon: ChefHat },
  { label: "Đang giao", icon: Bike },
  { label: "Đã giao", icon: Check },
]

function getStepState(status: OrderStatus, stepIndex: number): "done" | "current" | "todo" {
  if (status === "PENDING" || status === "CANCELLED") return "todo"
  if (status === "DELIVERED") return "done"
  if (status === "DELIVERING") {
    if (stepIndex < 2) return "done"
    if (stepIndex === 2) return "current"
    return "todo"
  }
  // CONFIRMED
  if (stepIndex === 0) return "done"
  if (stepIndex === 1) return "current"
  return "todo"
}

function formatMoney(amount: number) {
  return `${amount.toLocaleString("vi-VN")}đ`
}

function formatDateTime(iso: string) {
  const date = new Date(iso)
  return `${date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}, ${date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })}`
}

export default function OrderDetailScreen() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ orderId?: string }>()
  const orderId = typeof params.orderId === "string" ? params.orderId : ""
  const order = getOrderDetailById(orderId)

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <AppBackground />
      <ScreenHeader title="Chi tiết đơn hàng" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 8) + 20 }}
      >
        {!order ? (
          <View className="items-center px-5 pt-16">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ReceiptText size={28} color="#756A66" />
            </View>
            <Text className="mt-4 text-center text-subtitle font-semibold text-foreground">
              Không tìm thấy đơn hàng
            </Text>
            <Text className="mt-1 text-center text-body-sm text-muted-foreground">
              Đơn hàng này không còn tồn tại hoặc chưa được đồng bộ.
            </Text>
          </View>
        ) : (
          <View className="gap-3 px-4 pt-3">
            <View className="rounded-[20px] border border-border bg-muted p-4">
              <View className="flex-row items-start justify-between gap-2">
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="text-body-lg font-extrabold text-foreground">
                    #{order.orderCode}
                  </Text>
                  <Text className="mt-0.5 text-caption text-muted-foreground">
                    Đặt lúc {formatDateTime(order.createdAt)}
                  </Text>
                </View>
                <StatusBadge status={order.status} />
              </View>

              <View className="mt-5 flex-row justify-between">
                {TIMELINE_STEPS.map((step, index) => {
                  const state = getStepState(order.status, index)
                  const Icon = step.icon
                  const isLast = index === TIMELINE_STEPS.length - 1
                  const lineDone = state === "done" || (state === "current" && index > 0)
                  return (
                    <View key={step.label} className="flex-1 items-center">
                      <View className="w-full flex-row items-center">
                        <View className={`h-[2px] flex-1 ${index === 0 ? "bg-transparent" : lineDone ? "bg-primary" : "bg-border"}`} />
                        <View
                          className={
                            state === "todo"
                              ? "h-9 w-9 items-center justify-center rounded-full bg-surface"
                              : "h-9 w-9 items-center justify-center rounded-full bg-primary"
                          }
                        >
                          <Icon size={16} color={state === "todo" ? "#A8A29E" : "#FFFFFF"} />
                        </View>
                        <View className={`h-[2px] flex-1 ${isLast ? "bg-transparent" : lineDone ? "bg-primary" : "bg-border"}`} />
                      </View>
                      <Text
                        numberOfLines={1}
                        className={
                          state === "todo"
                            ? "mt-1.5 text-label font-medium text-muted-foreground"
                            : "mt-1.5 text-label font-bold text-foreground"
                        }
                      >
                        {step.label}
                      </Text>
                      {isLast && order.deliveredAt ? (
                        <Text className="text-label text-muted-foreground">
                          {new Date(order.deliveredAt).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      ) : null}
                    </View>
                  )
                })}
              </View>

              {order.status === "CANCELLED" ? (
                <View className="mt-3 flex-row items-center gap-1.5 rounded-xl bg-neutral-surface px-3 py-2">
                  <XCircle size={15} color="#57534E" />
                  <Text className="text-caption font-medium text-neutral">
                    Đơn đã hủy — {PAYMENT_STATUS_LABEL[order.paymentStatus]}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Quán + tài xế + địa chỉ */}
            <View className="rounded-[20px] border border-border bg-muted p-4">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Xem quán ${order.restaurantName ?? "Nhà hàng"}`}
                onPress={() =>
                  router.push({
                    pathname: "/restaurant/[restaurantId]",
                    params: { restaurantId: order.restaurantId ?? "" },
                  })
                }
                className="flex-row items-center gap-2.5 pb-3 active:opacity-70"
              >
                {order.restaurantLogo ? (
                  <View className="h-11 w-11 overflow-hidden rounded-[12px] bg-surface">
                    <Image source={{ uri: order.restaurantLogo }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
                  </View>
                ) : (
                  <View className="h-11 w-11 items-center justify-center rounded-[12px] bg-surface">
                    <ReceiptText size={19} color="#756A66" />
                  </View>
                )}
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="text-subtitle font-bold text-foreground">
                    {order.restaurantName ?? "Nhà hàng"}
                  </Text>
                  <Text numberOfLines={1} className="text-caption text-muted-foreground">
                    {PAYMENT_LABEL[order.paymentMethod]} · {PAYMENT_STATUS_LABEL[order.paymentStatus]}
                  </Text>
                </View>
                <ChevronRight size={18} color="#756A66" />
              </Pressable>

              <View className="border-t border-border pt-3">
                <View className="flex-row items-center justify-between gap-2">
                  <View className="min-w-0 flex-1">
                    <Text className="text-caption text-muted-foreground">Tài xế giao hàng</Text>
                    <Text numberOfLines={1} className="mt-0.5 text-subtitle font-bold text-foreground">
                      {order.driverName ?? "Chưa có tài xế"}
                    </Text>
                    {order.driverPhone ? (
                      <Text className="mt-0.5 text-body-sm text-muted-foreground">{order.driverPhone}</Text>
                    ) : null}
                  </View>
                  <View className="flex-row gap-2">
                    <View className="h-10 w-10 items-center justify-center rounded-full bg-surface opacity-50">
                      <Phone size={20} />
                    </View>
                    <View className="h-10 w-10 items-center justify-center rounded-full bg-surface opacity-50">
                      <MessageCircle size={20} />
                    </View>
                  </View>
                </View>
                {order.addressLine ? (
                  <View className="mt-3 flex-row items-start gap-1.5 border-t border-border pt-3">
                    <MapPin size={15} color="#756A66" />
                    <Text className="flex-1 text-body-sm text-foreground">
                      Giao đến: {order.addressLine}
                      {order.recipientName ? ` · ${order.recipientName}` : ""}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Danh sách món */}
            <View className="rounded-[20px] border border-border bg-muted p-4">
              <Text className="text-subtitle font-extrabold text-foreground">Danh sách món</Text>
              <View className="mt-3 gap-3">
                {order.items.map((item) => (
                  <View key={`${item.foodName}-${item.unitPrice}`} className="flex-row items-center gap-3">
                    {item.foodImage ? (
                      <View className="h-14 w-14 overflow-hidden rounded-[12px] bg-surface">
                        <Image source={{ uri: item.foodImage }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
                      </View>
                    ) : (
                      <View className="h-14 w-14 items-center justify-center rounded-[12px] bg-surface">
                        <ReceiptText size={20} color="#756A66" />
                      </View>
                    )}
                    <View className="min-w-0 flex-1">
                      <Text numberOfLines={1} className="text-body font-bold text-foreground">
                        {item.foodName}
                      </Text>
                      {item.options.length > 0 ? (
                        <Text numberOfLines={2} className="mt-0.5 text-caption text-muted-foreground">
                          {item.options.map((option) => `${option.groupName}: ${option.optionName}`).join(" · ")}
                        </Text>
                      ) : null}
                    </View>
                    <Text className="text-body-sm font-semibold text-muted-foreground">x{item.quantity}</Text>
                    <Text className="w-[76px] text-right text-body font-bold text-primary">
                      {formatMoney(item.totalPrice)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Thanh toán */}
            <View className="rounded-[20px] border border-border bg-muted p-4">
              <PaymentRow label="Tạm tính" value={formatMoney(order.foodAmount)} />
              <PaymentRow label="Phí vận chuyển" value={formatMoney(order.shipFee)} />
              {order.discountAmount > 0 ? (
                <PaymentRow
                  label={order.voucherCode ? `Giảm giá (${order.voucherCode})` : "Giảm giá (Voucher)"}
                  value={`-${formatMoney(order.discountAmount)}`}
                  valueClassName="text-success"
                />
              ) : null}
              {order.tipAmount > 0 ? (
                <PaymentRow label="Tip tài xế" value={formatMoney(order.tipAmount)} />
              ) : null}
              <View className="mt-3 flex-row items-center justify-between border-t border-border pt-3">
                <Text className="text-subtitle font-extrabold text-foreground">Tổng thanh toán</Text>
                <Text className="text-body-lg font-extrabold text-primary">{formatMoney(order.totalAmount)}</Text>
              </View>
            </View>

            {/* Nút visual disabled — nối thật ở giai đoạn API */}
            <View className="flex-row gap-3">
              <View className="h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-primary bg-muted opacity-50">
                <Headset size={17} color="#F97316" />
                <Text className="text-body font-bold text-primary">Liên hệ</Text>
              </View>
              <View className="h-12 flex-1 flex-row items-center justify-center rounded-full bg-primary opacity-50">
                <Text className="text-body font-bold text-white">Theo dõi đơn hàng</Text>
              </View>
            </View>

            {order.status === "PENDING" ? (
              <View className="flex-row items-center gap-1.5 px-1">
                <TriangleAlert size={14} color="#B45309" />
                <Text className="flex-1 text-caption text-warning">
                  Đơn đang chờ quán xác nhận. Tài xế sẽ được gán sau khi quán nhận đơn.
                </Text>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

function PaymentRow({
  label,
  value,
  valueClassName = "text-foreground",
}: {
  label: string
  value: string
  valueClassName?: string
}) {
  return (
    <View className="flex-row items-center justify-between py-1">
      <Text className="text-body-sm text-muted-foreground">{label}</Text>
      <Text className={`text-body-sm font-semibold ${valueClassName}`}>{value}</Text>
    </View>
  )
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const Config: Record<OrderStatus, { badgeClass: string; textClass: string; iconColor: string }> = {
    PENDING: { badgeClass: "bg-warning-surface", textClass: "text-warning", iconColor: "#B45309" },
    CONFIRMED: { badgeClass: "bg-warning-surface", textClass: "text-warning", iconColor: "#B45309" },
    DELIVERING: { badgeClass: "bg-info-surface", textClass: "text-info", iconColor: "#1D4ED8" },
    DELIVERED: { badgeClass: "bg-success-surface", textClass: "text-success", iconColor: "#15803D" },
    CANCELLED: { badgeClass: "bg-neutral-surface", textClass: "text-neutral", iconColor: "#57534E" },
  }

  const config = Config[status]

  return (
    <View className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${config.badgeClass}`}>
      <Text className={`text-caption font-bold ${config.textClass}`}>{STATUS_LABEL[status]}</Text>
    </View>
  )
}