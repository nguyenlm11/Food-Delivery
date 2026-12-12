import { useState } from "react"
import { Pressable, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { Bike, Banknote, CheckCircle2, ChevronRight, ClipboardClock, ReceiptText, Search, SlidersHorizontal, Wallet, XCircle } from "lucide-react-native"
import Animated from "react-native-reanimated"
import { router } from "expo-router"

import { Text } from "../../../shared/ui/text"
import { Input } from "../../../shared/ui/input"
import { useCustomerTabScroll } from "../../../features/customer/components/customer-tab-visibility"

// NOTE(BE): GET /orders/me trả orders[] đã flatten restaurantName,
// restaurantLogo, driverName, driverPhone, paymentMethod/paymentStatus,
// status gồm PENDING | CONFIRMED | DELIVERING | DELIVERED | CANCELLED.
// LƯU Ý: list API hiện KHÔNG kèm items[] (tên/ảnh món chỉ có ở GET /orders/:orderId).
// UI-first: previewFoods trong mock dưới đây nằm ngoài payload list hiện tại,
// chỉ dựng để duyệt visual; khi nối API cần BE bổ sung items preview cho list
// hoặc app tải chi tiết từng đơn — quyết định này chốt ở giai đoạn API.
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "DELIVERING"
  | "DELIVERED"
  | "CANCELLED"

export type PaymentMethod = "WALLET" | "CASH"

export interface OrderFoodPreview {
  foodName: string
  foodImage: string
  quantity: number
}

export interface OrderListItem {
  _id: string
  orderCode: string
  restaurantId?: string
  restaurantName?: string
  restaurantLogo?: string
  driverName?: string
  paymentMethod: PaymentMethod
  status: OrderStatus
  totalAmount: number
  createdAt: string
  previewFoods: OrderFoodPreview[]
  previewFoodCount: number
}

type TabKey = "all" | "processing" | "delivering" | "delivered" | "cancelled"

// statuses: nhóm status BE tương ứng từng tab; null = tất cả.
// Khi nối API sẽ truyền các status này xuống GET /orders/me.
const TABS: { key: TabKey; label: string; emptyMessage: string; statuses: OrderStatus[] | null }[] = [
  { key: "all", label: "Tất cả", emptyMessage: "Bạn chưa có đơn hàng nào", statuses: null },
  { key: "processing", label: "Đang xử lý", emptyMessage: "Chưa có đơn đang xử lý nào", statuses: ["PENDING", "CONFIRMED"] },
  { key: "delivering", label: "Đang giao", emptyMessage: "Chưa có đơn đang giao nào", statuses: ["DELIVERING"] },
  { key: "delivered", label: "Đã giao", emptyMessage: "Chưa có đơn đã giao nào", statuses: ["DELIVERED"] },
  { key: "cancelled", label: "Đã hủy", emptyMessage: "Chưa có đơn đã hủy nào", statuses: ["CANCELLED"] },
]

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

// Mock cục bộ cho UI-first — field đơn/quán/tài xế/thanh toán đúng GET /orders/me.
// previewFoods/previewFoodCount là phần visual chờ quyết định API (xem NOTE(BE) ở trên).
const MOCK_ORDERS: OrderListItem[] = [
  {
    _id: "mock-1",
    orderCode: "FD26121001",
    restaurantName: "Bếp Nhà · Cơm ngon mỗi ngày",
    restaurantId: "rest-1",
    restaurantLogo: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&auto=format&fit=crop&q=80",
    driverName: "Nguyễn Văn A",
    paymentMethod: "WALLET",
    status: "DELIVERING",
    totalAmount: 135000,
    createdAt: "2026-12-10T11:20:00.000Z",
    previewFoods: [
      { foodName: "Cơm tấm sườn bì chả", foodImage: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80", quantity: 1 },
      { foodName: "Trà sữa trân châu", foodImage: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80", quantity: 2 },
      { foodName: "Gỏi cuốn tôm thịt", foodImage: "https://images.unsplash.com/photo-1606525437679-037aca74a3e9?w=300&auto=format&fit=crop&q=80", quantity: 1 },
    ],
    previewFoodCount: 4,
  },
  {
    _id: "mock-2",
    orderCode: "FD26120908",
    restaurantName: "The Burger Corner",
    restaurantId: "rest-2",
    restaurantLogo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80",
    paymentMethod: "CASH",
    status: "PENDING",
    totalAmount: 189000,
    createdAt: "2026-12-10T10:05:00.000Z",
    previewFoods: [
      { foodName: "Burger bò phô mai", foodImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80", quantity: 1 },
      { foodName: "Khoai tây chiên", foodImage: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300&auto=format&fit=crop&q=80", quantity: 1 },
    ],
    previewFoodCount: 2,
  },
  {
    _id: "mock-3",
    orderCode: "FD26120812",
    restaurantName: "Phở Hà Nội",
    restaurantId: "rest-3",
    restaurantLogo: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=200&auto=format&fit=crop&q=80",
    driverName: "Trần Minh Tuấn",
    paymentMethod: "WALLET",
    status: "DELIVERED",
    totalAmount: 85000,
    createdAt: "2026-12-09T18:30:00.000Z",
    previewFoods: [
      { foodName: "Phở bò tái chín", foodImage: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=300&auto=format&fit=crop&q=80", quantity: 1 },
      { foodName: "Quẩy giòn", foodImage: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=300&auto=format&fit=crop&q=80", quantity: 1 },
    ],
    previewFoodCount: 2,
  },
  {
    _id: "mock-4",
    orderCode: "FD26120703",
    restaurantName: "Trà sữa Mộc",
    restaurantId: "rest-closed",
    restaurantLogo: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&auto=format&fit=crop&q=80",
    paymentMethod: "WALLET",
    status: "CANCELLED",
    totalAmount: 55000,
    createdAt: "2026-12-08T09:15:00.000Z",
    previewFoods: [
      { foodName: "Trà sữa trân châu đường đen", foodImage: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80", quantity: 1 },
    ],
    previewFoodCount: 1,
  },
]

export default function OrdersScreen() {
  const insets = useSafeAreaInsets()
  const tabScrollHandler = useCustomerTabScroll()
  const [activeTab, setActiveTab] = useState<TabKey>("all")
  const [searchInput, setSearchInput] = useState("")

  const allowedStatuses = TABS.find((tab) => tab.key === activeTab)?.statuses ?? null
  const keyword = searchInput.trim().toLocaleLowerCase("vi-VN")
  const orders = MOCK_ORDERS.filter((order) => {
    if (allowedStatuses && !allowedStatuses.includes(order.status)) return false
    if (!keyword) return true
    const fields = [
      order.orderCode,
      order.restaurantName ?? "",
      order.driverName ?? "",
      ...order.previewFoods.map((food) => food.foodName),
    ]
    return fields.some((field) => field.toLocaleLowerCase("vi-VN").includes(keyword))
  })

  const activeEmptyMessage = keyword
    ? "Không tìm thấy đơn hàng phù hợp"
    : TABS.find((tab) => tab.key === activeTab)?.emptyMessage ??
    "Bạn chưa có đơn hàng nào"

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-white">
      <Animated.ScrollView
        onScroll={tabScrollHandler}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 88 + Math.max(insets.bottom, 8) + 20 }}
      >
        <View className="bg-white pb-3">
          <View className="bg-primary px-5 py-10">
            <Text className="text-center text-xl font-extrabold text-white">
              Lịch sử đơn hàng
            </Text>
          </View>

          <View className="-mt-7 mx-5 flex-row items-stretch gap-2">
            <View className="h-14 flex-1 flex-row items-center rounded-full bg-muted pl-4 pr-2">
              <Search size={20} color="#756A66" />
              <Input
                value={searchInput}
                onChangeText={setSearchInput}
                placeholder="Tìm theo mã đơn, tên món, người nhận..."
                placeholderTextColor="#A8A29E"
                returnKeyType="search"
                accessibilityLabel="Tìm theo mã đơn, tên món, người nhận"
                className="h-full flex-1 border-0 bg-transparent px-2.5 shadow-none"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bộ lọc nâng cao"
              className="h-14 w-14 items-center justify-center rounded-full bg-muted active:opacity-70"
            >
              <SlidersHorizontal size={19} color="#2D211D" />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}
            accessibilityRole="tablist">
            {TABS.map((tab) => {
              const selected = tab.key === activeTab
              return (
                <Pressable
                  key={tab.key}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected }}
                  onPress={() => setActiveTab(tab.key)}
                  className={selected ? "rounded-full bg-primary px-3.5 py-2 active:opacity-80" : "rounded-full bg-white border border-border px-3.5 py-2 active:opacity-80"}
                >
                  <Text
                    numberOfLines={1}
                    className={selected ? "text-body-sm font-bold text-white" : "text-body-sm font-medium text-muted-foreground"}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              )
            })}
          </ScrollView>
        </View>

        {orders.length === 0 ? (
          <View className="items-center px-1 pt-16">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ReceiptText size={28} color="#756A66" />
            </View>
            <Text className="mt-4 text-center text-subtitle font-semibold text-foreground">
              {activeEmptyMessage}
            </Text>
            <Text className="mt-1 text-center text-body-sm text-muted-foreground">
              Các đơn hàng của bạn sẽ xuất hiện tại đây.
            </Text>
          </View>
        ) : (
          <View className="gap-3 px-1 pt-4">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </View>
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  )
}

function OrderCard({ order }: { order: OrderListItem }) {
  const date = new Date(order.createdAt)
  const timeLabel = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
  const dayLabel = date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

  const PaymentIcon = order.paymentMethod === "WALLET" ? Wallet : Banknote
  const visibleFoods = order.previewFoods.slice(0, 3)
  const remainingFoods = order.previewFoodCount - visibleFoods.length
  const foodNamesLabel = order.previewFoods
    .map((food) => (food.quantity > 1 ? `${food.quantity} × ${food.foodName}` : food.foodName))
    .join(", ")

  return (
    <View className="rounded-[20px] border border-border bg-surface p-4">
      {/* Hàng 1: mã đơn + trạng thái */}
      <View className="flex-row items-start justify-between gap-2">
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-subtitle font-bold text-foreground">
            Đơn hàng #{order.orderCode}
          </Text>
          <Text className="mt-0.5 text-caption text-muted-foreground">
            {timeLabel}, {dayLabel}
          </Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      {/* Hàng 2: quán + tài xế */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Xem quán ${order.restaurantName ?? "Nhà hàng"}`}
        onPress={() =>
          router.push({
            pathname: "/restaurant/[restaurantId]",
            params: { restaurantId: order.restaurantId ?? "" },
          })
        }
        className="mt-3 flex-row items-center gap-2.5 active:opacity-70"
      >
        {order.restaurantLogo ? (
          <View className="h-10 w-10 overflow-hidden rounded-[10px] bg-muted">
            <Image
              source={{ uri: order.restaurantLogo }}
              contentFit="cover"
              style={{ width: "100%", height: "100%" }}
            />
          </View>
        ) : (
          <View className="h-10 w-10 items-center justify-center rounded-[10px] bg-muted">
            <ReceiptText size={18} color="#756A66" />
          </View>
        )}
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-body font-bold text-foreground">
            {order.restaurantName ?? "Nhà hàng"}
          </Text>
          <Text numberOfLines={1} className="text-caption text-muted-foreground">
            Giao bởi: {order.driverName ?? "—"}
          </Text>
        </View>
        <ChevronRight size={18} color="#756A66" />
      </Pressable>

      {/* Hàng 3: tên món */}
      {foodNamesLabel ? (
        <Text numberOfLines={2} className="mt-3 text-body-sm text-foreground">
          {foodNamesLabel}
          {remainingFoods > 0 ? ` +${remainingFoods} món khác` : ""}
        </Text>
      ) : null}

      {/* Hàng 4: ảnh món + tổng tiền/thanh toán */}
      <View className="mt-2.5 flex-row items-end justify-between gap-3">
        <View className="flex-row gap-1.5">
          {visibleFoods.map((food) => (
            <View key={food.foodName} className="h-12 w-12 overflow-hidden rounded-[10px] bg-muted">
              <Image
                source={{ uri: food.foodImage }}
                contentFit="cover"
                style={{ width: "100%", height: "100%" }}
              />
            </View>
          ))}
          {remainingFoods > 0 ? (
            <View className="h-12 w-12 items-center justify-center rounded-[10px] bg-muted">
              <Text className="text-label font-semibold text-muted-foreground">
                +{remainingFoods} món
              </Text>
            </View>
          ) : null}
        </View>

        <View className="items-end">
          <Text className="text-body-lg font-extrabold text-primary">
            {order.totalAmount.toLocaleString("vi-VN")}đ
          </Text>
          <View className="mt-0.5 flex-row items-center gap-1">
            <PaymentIcon size={13} color="#756A66" />
            <Text className="text-label text-muted-foreground">
              Thanh toán: {PAYMENT_LABEL[order.paymentMethod]}
            </Text>
          </View>
        </View>
      </View>

      {/* Nút xem chi tiết: điều hướng sang Order Detail theo _id (UI-first tra mock ở detail). */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Xem chi tiết đơn ${order.orderCode}`}
        onPress={() =>
          router.push({
            pathname: "/(customer)/orders/[orderId]",
            params: { orderId: order._id },
          })
        }
        className="mt-3.5 flex-row items-center justify-center gap-0.5 rounded-full border border-primary py-2.5 active:opacity-70"
      >
        <Text className="text-body-sm font-bold text-primary">Xem chi tiết</Text>
        <ChevronRight size={15} color="#F97316" />
      </Pressable>
    </View>
  )
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const Config: Record<
    OrderStatus,
    { icon: typeof Bike; badgeClass: string; textClass: string; iconColor: string }
  > = {
    PENDING: {
      icon: ClipboardClock,
      badgeClass: "bg-warning-surface",
      textClass: "text-warning",
      iconColor: "#B45309",
    },
    CONFIRMED: {
      icon: ClipboardClock,
      badgeClass: "bg-warning-surface",
      textClass: "text-warning",
      iconColor: "#B45309",
    },
    DELIVERING: {
      icon: Bike,
      badgeClass: "bg-info-surface",
      textClass: "text-info",
      iconColor: "#1D4ED8",
    },
    DELIVERED: {
      icon: CheckCircle2,
      badgeClass: "bg-success-surface",
      textClass: "text-success",
      iconColor: "#15803D",
    },
    CANCELLED: {
      icon: XCircle,
      badgeClass: "bg-neutral-surface",
      textClass: "text-neutral",
      iconColor: "#57534E",
    },
  }

  const config = Config[status]
  const Icon = config.icon

  return (
    <View className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${config.badgeClass}`}>
      <Icon size={13} color={config.iconColor} />
      <Text className={`text-caption font-bold ${config.textClass}`}>
        {STATUS_LABEL[status]}
      </Text>
    </View>
  )
}
