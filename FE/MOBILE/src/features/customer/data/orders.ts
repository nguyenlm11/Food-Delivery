// Danh sách đơn hàng của khách.
// Shape bám GET /orders/me: BE đã flatten restaurantName, restaurantLogo,
// driverName, driverPhone, paymentMethod/paymentStatus, status.
// Khi nối API chỉ cần thay ruột getOrders / getOrderById.

export type OrderStatus = "PENDING" | "CONFIRMED" | "DELIVERING" | "DELIVERED" | "CANCELLED"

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

// Mock cục bộ cho UI-first — field đơn/quán/tài xế/thanh toán đúng GET /orders/me.
// previewFoods/previewFoodCount là phần visual chờ quyết định API.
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
    restaurantName: "Pizza & Friends",
    restaurantId: "rest-3",
    restaurantLogo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&auto=format&fit=crop&q=80",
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

export function getOrders() {
  return MOCK_ORDERS
}

export function getOrderById(id: string) {
  return MOCK_ORDERS.find((order) => order._id === id)
}
