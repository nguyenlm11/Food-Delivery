import { router, useLocalSearchParams } from "expo-router"
import { Pressable, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { Bike, Check, ChefHat, ChevronLeft, ChevronRight, ClipboardClock, Headset, MapPin, MessageCircle, Phone, ReceiptText, TriangleAlert, XCircle } from "lucide-react-native"
import { Text } from "../../../shared/ui/text"
import type { OrderStatus, PaymentMethod } from "./index"

type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

interface OrderItemOption {
  groupName: string
  optionName: string
  priceAdjustment: number
}

interface OrderItem {
  foodName: string
  foodImage: string
  unitPrice: number
  quantity: number
  totalPrice: number
  options: OrderItemOption[]
}

interface OrderDetail {
  _id: string
  orderCode: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  restaurantId?: string
  restaurantName?: string
  restaurantLogo?: string
  driverName?: string
  driverPhone?: string
  addressLine?: string
  recipientName?: string
  recipientPhone?: string
  voucherCode?: string | null
  foodAmount: number
  shipFee: number
  discountAmount: number
  tipAmount: number
  totalAmount: number
  createdAt: string
  deliveredAt?: string | null
  items: OrderItem[]
}

const MOCK_ORDER_DETAILS: Record<string, OrderDetail> = {
  "mock-1": {
    _id: "mock-1",
    orderCode: "FD26121001",
    status: "DELIVERING",
    paymentMethod: "WALLET",
    paymentStatus: "PAID",
    restaurantName: "Bếp Nhà · Cơm ngon mỗi ngày",
    restaurantId: "rest-1",
    restaurantLogo:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&auto=format&fit=crop&q=80",
    driverName: "Nguyễn Văn A",
    driverPhone: "0901 234 567",
    addressLine: "S1.03 Vinhome Grand Park",
    recipientName: "Nguyễn Văn A",
    recipientPhone: "0901 234 567",
    voucherCode: null,
    foodAmount: 120000,
    shipFee: 15000,
    discountAmount: 0,
    tipAmount: 0,
    totalAmount: 135000,
    createdAt: "2026-12-10T11:20:00.000Z",
    deliveredAt: null,
    items: [
      {
        foodName: "Cơm tấm sườn bì chả",
        foodImage:
          "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80",
        unitPrice: 70000,
        quantity: 1,
        totalPrice: 70000,
        options: [
          { groupName: "Thêm", optionName: "Ít cay", priceAdjustment: 0 },
          { groupName: "Đồ uống", optionName: "Trà đá", priceAdjustment: 0 },
        ],
      },
      {
        foodName: "Trà sữa trân châu",
        foodImage:
          "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
        unitPrice: 20000,
        quantity: 2,
        totalPrice: 40000,
        options: [
          { groupName: "Size", optionName: "Size M", priceAdjustment: 0 },
          { groupName: "Đường", optionName: "Ít đường", priceAdjustment: 0 },
        ],
      },
      {
        foodName: "Gỏi cuốn tôm thịt",
        foodImage:
          "https://images.unsplash.com/photo-1606525437679-037aca74a3e9?w=300&auto=format&fit=crop&q=80",
        unitPrice: 10000,
        quantity: 1,
        totalPrice: 10000,
        options: [],
      },
    ],
  },
  "mock-2": {
    _id: "mock-2",
    orderCode: "FD26120908",
    status: "PENDING",
    paymentMethod: "CASH",
    paymentStatus: "PENDING",
    restaurantName: "The Burger Corner",
    restaurantId: "rest-2",
    restaurantLogo:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80",
    addressLine: "S1.03 Vinhome Grand Park",
    recipientName: "Nguyễn Văn A",
    recipientPhone: "0901 234 567",
    voucherCode: "BURGER10",
    foodAmount: 185000,
    shipFee: 14000,
    discountAmount: 10000,
    tipAmount: 0,
    totalAmount: 189000,
    createdAt: "2026-12-10T10:05:00.000Z",
    deliveredAt: null,
    items: [
      {
        foodName: "Burger bò phô mai",
        foodImage:
          "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80",
        unitPrice: 145000,
        quantity: 1,
        totalPrice: 145000,
        options: [
          { groupName: "Size", optionName: "Size L", priceAdjustment: 0 },
          { groupName: "Thêm", optionName: "Phô mai lát", priceAdjustment: 0 },
        ],
      },
      {
        foodName: "Khoai tây chiên",
        foodImage:
          "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300&auto=format&fit=crop&q=80",
        unitPrice: 40000,
        quantity: 1,
        totalPrice: 40000,
        options: [],
      },
    ],
  },
  "mock-3": {
    _id: "mock-3",
    orderCode: "FD26120812",
    status: "DELIVERED",
    paymentMethod: "WALLET",
    paymentStatus: "PAID",
    restaurantName: "Phở Hà Nội",
    restaurantId: "rest-3",
    restaurantLogo:
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=200&auto=format&fit=crop&q=80",
    driverName: "Trần Minh Tuấn",
    driverPhone: "0912 345 678",
    addressLine: "S1.03 Vinhome Grand Park",
    recipientName: "Nguyễn Văn A",
    recipientPhone: "0901 234 567",
    voucherCode: null,
    foodAmount: 70000,
    shipFee: 15000,
    discountAmount: 0,
    tipAmount: 0,
    totalAmount: 85000,
    createdAt: "2026-12-09T18:30:00.000Z",
    deliveredAt: "2026-12-09T19:05:00.000Z",
    items: [
      {
        foodName: "Phở bò tái chín",
        foodImage:
          "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=300&auto=format&fit=crop&q=80",
        unitPrice: 55000,
        quantity: 1,
        totalPrice: 55000,
        options: [{ groupName: "Thêm", optionName: "Bò viên", priceAdjustment: 0 }],
      },
      {
        foodName: "Quẩy giòn",
        foodImage:
          "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=300&auto=format&fit=crop&q=80",
        unitPrice: 15000,
        quantity: 1,
        totalPrice: 15000,
        options: [],
      },
    ],
  },
  "mock-4": {
    _id: "mock-4",
    orderCode: "FD26120703",
    status: "CANCELLED",
    paymentMethod: "WALLET",
    paymentStatus: "REFUNDED",
    restaurantName: "Trà sữa Mộc",
    restaurantId: "rest-closed",
    restaurantLogo:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&auto=format&fit=crop&q=80",
    addressLine: "S1.03 Vinhome Grand Park",
    recipientName: "Nguyễn Văn A",
    recipientPhone: "0901 234 567",
    voucherCode: null,
    foodAmount: 45000,
    shipFee: 10000,
    discountAmount: 0,
    tipAmount: 0,
    totalAmount: 55000,
    createdAt: "2026-12-08T09:15:00.000Z",
    deliveredAt: null,
    items: [
      {
        foodName: "Trà sữa trân châu đường đen",
        foodImage:
          "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
        unitPrice: 45000,
        quantity: 1,
        totalPrice: 45000,
        options: [
          { groupName: "Size", optionName: "Size M", priceAdjustment: 0 },
          { groupName: "Đá", optionName: "Ít đá", priceAdjustment: 0 },
        ],
      },
    ],
  },
}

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
  const order = MOCK_ORDER_DETAILS[orderId]

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 8) + 20 }}
      >
        {/* Header cam giống Home/Orders */}
        <View className="bg-white pb-3">
          <View className="bg-primary px-5 py-10">
            <View className="flex-row items-center">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                hitSlop={10}
                onPress={() => router.back()}
                className="h-10 w-10 items-center justify-center rounded-full bg-white/20 active:opacity-70"
              >
                <ChevronLeft size={25} color="#FFFFFF" />
              </Pressable>
              <Text className="flex-1 text-center text-xl font-extrabold text-white">
                Chi tiết đơn hàng
              </Text>
              <View className="h-10 w-10" />
            </View>
          </View>
        </View>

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
          <View className="px-5">
            <View className="py-4">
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
                              ? "h-9 w-9 items-center justify-center rounded-full bg-muted"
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

            <View className="border-t border-border" />

            {/* Quán: mở màn chi tiết quán */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Xem quán ${order.restaurantName ?? "Nhà hàng"}`}
              onPress={() =>
                router.push({
                  pathname: "/restaurant/[restaurantId]",
                  params: { restaurantId: order.restaurantId ?? "" },
                })
              }
              className="flex-row items-center gap-2.5 py-4 active:opacity-70"
            >
              {order.restaurantLogo ? (
                <View className="h-11 w-11 overflow-hidden rounded-[12px] bg-muted">
                  <Image source={{ uri: order.restaurantLogo }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
                </View>
              ) : (
                <View className="h-11 w-11 items-center justify-center rounded-[12px] bg-muted">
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

            <View className="border-t border-border" />

            {/* Tài xế */}
            <View className="py-4">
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
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-muted opacity-50">
                    <Phone size={20} />
                  </View>
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-muted opacity-50">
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

            <View className="border-t border-border" />

            {/* Danh sách món */}
            <View className="py-4">
              <Text className="text-subtitle font-extrabold text-foreground">Danh sách món</Text>
              <View className="mt-3 gap-3">
                {order.items.map((item) => (
                  <View key={`${item.foodName}-${item.unitPrice}`} className="flex-row items-center gap-3">
                    {item.foodImage ? (
                      <View className="h-14 w-14 overflow-hidden rounded-[12px] bg-muted">
                        <Image source={{ uri: item.foodImage }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
                      </View>
                    ) : (
                      <View className="h-14 w-14 items-center justify-center rounded-[12px] bg-muted">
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

            <View className="border-t border-border" />

            {/* Thanh toán */}
            <View className="py-4">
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

            <View className="border-t border-border" />

            {/* Nút visual disabled — nối thật ở giai đoạn API */}
            <View className="pt-4 flex-row gap-3">
              <View className="h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-primary opacity-50">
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
  const Config: Record<OrderStatus, { icon: typeof Bike; badgeClass: string; textClass: string; iconColor: string }> = {
    PENDING: { icon: ClipboardClock, badgeClass: "bg-warning-surface", textClass: "text-warning", iconColor: "#B45309" },
    CONFIRMED: { icon: ClipboardClock, badgeClass: "bg-warning-surface", textClass: "text-warning", iconColor: "#B45309" },
    DELIVERING: { icon: Bike, badgeClass: "bg-info-surface", textClass: "text-info", iconColor: "#1D4ED8" },
    DELIVERED: { icon: Check, badgeClass: "bg-success-surface", textClass: "text-success", iconColor: "#15803D" },
    CANCELLED: { icon: XCircle, badgeClass: "bg-neutral-surface", textClass: "text-neutral", iconColor: "#57534E" },
  }

  const config = Config[status]
  const Icon = config.icon

  return (
    <View className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${config.badgeClass}`}>
      <Icon size={13} color={config.iconColor} />
      <Text className={`text-caption font-bold ${config.textClass}`}>{STATUS_LABEL[status]}</Text>
    </View>
  )
}
