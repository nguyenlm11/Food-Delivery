// Nguồn dữ liệu quán duy nhất cho mọi màn (Home, Orders, chi tiết quán, Giỏ hàng).
// Shape bám Restaurant model của BE. Khi nối API, chỉ thay ruột các hàm bên dưới
// bằng lời gọi API, UI không phải sửa.

export type RestaurantStatus = "ACTIVE" | "INACTIVE" | "CLOSED" | "DELETED"

export interface RestaurantSummary {
  _id: string
  name: string
  description: string
  logoImage: string
  coverImage: string
  phone: string
  address: string
  openTime: string
  closeTime: string
  status: RestaurantStatus
  // NOTE(BE): Restaurant model chưa có các field dưới đây. Đang dùng giá trị tạm để dựng UI.
  rating: number
  totalReviews: number
  cuisine: string
  distance: string
  deliveryFee: number
  deliveryTime: string
  offer: string
}

const MOCK_RESTAURANTS: RestaurantSummary[] = [
  {
    _id: "rest-1",
    name: "Bếp Nhà · Cơm ngon mỗi ngày",
    description: "Cơm Việt · Món nhà làm",
    cuisine: "Cơm Việt · Món nhà làm",
    logoImage:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80",
    phone: "0901 234 567",
    address: "S1.03 Vinhome Grand Park, Quận 9, TP.HCM",
    openTime: "08:00",
    closeTime: "22:00",
    status: "ACTIVE",
    rating: 4.8,
    totalReviews: 1240,
    distance: "1.2 km",
    deliveryFee: 15000,
    deliveryTime: "20–30 phút",
    offer: "Giảm 25.000đ",
  },
  {
    _id: "rest-2",
    name: "The Burger Corner",
    description: "Burger · Đồ ăn nhanh",
    cuisine: "Burger · Đồ ăn nhanh",
    logoImage:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
    phone: "0902 345 678",
    address: "12 Nguyễn Huệ, Quận 1, TP.HCM",
    openTime: "10:00",
    closeTime: "23:00",
    status: "ACTIVE",
    rating: 4.7,
    totalReviews: 860,
    distance: "1.8 km",
    deliveryFee: 20000,
    deliveryTime: "25–35 phút",
    offer: "Ưu đãi đến 30%",
  },
  {
    _id: "rest-3",
    name: "Pizza & Friends",
    description: "Pizza · Món Ý",
    cuisine: "Pizza · Món Ý",
    logoImage:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    phone: "0903 456 789",
    address: "45 Lê Lợi, Quận 1, TP.HCM",
    openTime: "09:00",
    closeTime: "22:30",
    status: "ACTIVE",
    rating: 4.9,
    totalReviews: 2015,
    distance: "2.1 km",
    deliveryFee: 25000,
    deliveryTime: "25–40 phút",
    offer: "Giảm 20.000đ",
  },
  {
    _id: "rest-closed",
    name: "Trà sữa Mộc",
    description: "Trà sữa · Đồ uống",
    cuisine: "Trà sữa · Đồ uống",
    logoImage:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&auto=format&fit=crop&q=80",
    phone: "0904 567 890",
    address: "88 Phan Xích Long, Phú Nhuận, TP.HCM",
    openTime: "08:00",
    closeTime: "22:00",
    status: "CLOSED",
    rating: 4.5,
    totalReviews: 320,
    distance: "0.8 km",
    deliveryFee: 12000,
    deliveryTime: "15–25 phút",
    offer: "",
  },
]

export const RESTAURANT_STATUS_LABEL: Record<RestaurantStatus, string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Tạm nghỉ",
  CLOSED: "Tạm nghỉ",
  DELETED: "Ngừng hoạt động",
}

// Trạng thái nhận đơn suy ra từ status, không tự tính theo giờ mở/đóng cửa.
export const isRestaurantOpen = (restaurant: RestaurantSummary) =>
  restaurant.status === "ACTIVE"

export function getRestaurants() {
  return MOCK_RESTAURANTS
}

export function getRestaurantById(id: string) {
  return MOCK_RESTAURANTS.find((restaurant) => restaurant._id === id)
}
