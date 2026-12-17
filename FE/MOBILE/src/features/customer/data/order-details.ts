// Chi tiết một đơn hàng.
// Shape bám GET /orders/me/:orderId. Tên/logo quán lấy từ features/restaurant/data/restaurants.ts
// để nhất quán với Home, Orders và chi tiết quán.
// Khi nối API chỉ cần thay ruột getOrderDetailById.

import { getRestaurantById } from "../../restaurant/data/restaurants"
import type { OrderStatus, PaymentMethod } from "./orders"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

export interface OrderItemOption {
  groupName: string
  optionName: string
  priceAdjustment: number
}

export interface OrderItem {
  foodName: string
  foodImage: string
  unitPrice: number
  quantity: number
  totalPrice: number
  options: OrderItemOption[]
}

export interface OrderDetail {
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
    restaurantName: getRestaurantById("rest-1")?.name,
    restaurantId: "rest-1",
    restaurantLogo: getRestaurantById("rest-1")?.logoImage,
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
    restaurantName: getRestaurantById("rest-2")?.name,
    restaurantId: "rest-2",
    restaurantLogo: getRestaurantById("rest-2")?.logoImage,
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
    restaurantName: getRestaurantById("rest-3")?.name,
    restaurantId: "rest-3",
    restaurantLogo: getRestaurantById("rest-3")?.logoImage,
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
    restaurantName: getRestaurantById("rest-closed")?.name,
    restaurantId: "rest-closed",
    restaurantLogo: getRestaurantById("rest-closed")?.logoImage,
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

export function getOrderDetailById(id: string) {
  return MOCK_ORDER_DETAILS[id]
}
