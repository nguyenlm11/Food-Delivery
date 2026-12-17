// Dữ liệu cho màn Checkout (UI-first).
// Shape bám BE. Khi nối API chỉ cần thay ruột các hàm bên dưới, UI không phải sửa.
//
// NOTE(BE):
// - Địa chỉ: GET /addresses/me. Address bắt buộc longitude + latitude, label chỉ HOME | OFFICE.
// - Voucher: chưa có API cho CUSTOMER. GET /vouchers chỉ mở cho ADMIN | OWNER | RESTAURANT,
//   không có endpoint tra theo code. Quote/Create order nhận voucherId (ObjectId).
// - Ví: GET /wallets/me -> { balance }.
// - Tóm tắt tiền: GET /orders/quote?restaurantId=&addressId=&voucherId=
//   -> { foodAmount, shipFee, discountAmount, totalAmount }.
// - Đặt hàng: POST /orders body { restaurantId, addressId, voucherId?, paymentMethod, note? },
//   paymentMethod chỉ "WALLET" | "CASH".

export type CheckoutAddressLabel = "HOME" | "OFFICE"
export type CheckoutPaymentMethod = "WALLET" | "CASH"
export type CheckoutVoucherType = "FOOD" | "SHIP"
export type CheckoutVoucherTypeVoucher = "SYSTEM" | "RESTAURANT"
export type CheckoutVoucherTypeDiscount = "AMOUNT" | "PERCENT"

// Shape bám Address model: GET /addresses/me
export interface CheckoutAddress {
  _id: string
  label: CheckoutAddressLabel
  recipientName: string
  recipientPhone: string
  addressLine: string
  longitude: number
  latitude: number
  isDefault: boolean
}

// Shape bám Voucher model. `eligible` là field suy ra của UI (minPrice so với tạm tính),
// không có trong model.
export interface CheckoutVoucher {
  _id: string
  code: string
  name: string
  description: string
  type: CheckoutVoucherType
  typeVoucher: CheckoutVoucherTypeVoucher
  typeDiscount: CheckoutVoucherTypeDiscount
  discountValue: number
  maxDiscount: number | null
  minPrice: number
  endDate: string
  endTime: string
  eligible: boolean
}

// Shape bám response của GET /orders/quote
export interface CheckoutSummary {
  foodAmount: number
  shipFee: number
  discountAmount: number
  totalAmount: number
}

// Một dòng món trong đơn. Shape bám CartItem + CartItemOption của BE.
export interface CheckoutItemOption {
  groupName: string
  optionName: string
  priceAdjustment: number
}

export interface CheckoutItem {
  itemId: string
  foodId: string
  foodName: string
  foodImage: string
  unitPrice: number
  quantity: number
  options: CheckoutItemOption[]
}

const MOCK_ADDRESSES: CheckoutAddress[] = [
  {
    _id: "addr-1",
    label: "HOME",
    recipientName: "Lê Minh Ngân",
    recipientPhone: "0901 234 567",
    addressLine: "S1.03 Vinhome Grand Park, Quận 9, TP.HCM",
    longitude: 106.8432,
    latitude: 10.8449,
    isDefault: true,
  },
  {
    _id: "addr-2",
    label: "OFFICE",
    recipientName: "Lê Minh Ngân",
    recipientPhone: "0901 234 567",
    addressLine: "Tầng 8, Toà nhà Bitexco, 2 Hải Triều, Quận 1, TP.HCM",
    longitude: 106.7044,
    latitude: 10.7716,
    isDefault: false,
  },
  {
    _id: "addr-3",
    label: "HOME",
    recipientName: "Trần Thị Hoa",
    recipientPhone: "0938 112 233",
    addressLine: "12 Nguyễn Huệ, Quận 1, TP.HCM",
    longitude: 106.702,
    latitude: 10.776,
    isDefault: false,
  },
]

const MOCK_VOUCHERS: CheckoutVoucher[] = [
  {
    _id: "voucher-1",
    code: "FREESHIP20",
    name: "Giảm 20.000đ phí giao hàng",
    description: "Áp dụng cho mọi quán, đơn từ 0đ",
    type: "SHIP",
    typeVoucher: "SYSTEM",
    typeDiscount: "AMOUNT",
    discountValue: 20000,
    maxDiscount: 20000,
    minPrice: 0,
    endDate: "2026-12-31",
    endTime: "23:59",
    eligible: true,
  },
  {
    _id: "voucher-2",
    code: "FOODIE15",
    name: "Giảm 15% tiền món (tối đa 30.000đ)",
    description: "Đơn từ 100.000đ",
    type: "FOOD",
    typeVoucher: "SYSTEM",
    typeDiscount: "PERCENT",
    discountValue: 15,
    maxDiscount: 30000,
    minPrice: 100000,
    endDate: "2026-12-31",
    endTime: "23:59",
    eligible: true,
  },
  {
    _id: "voucher-3",
    code: "BIGORDER50",
    name: "Giảm 50.000đ tiền món",
    description: "Đơn từ 500.000đ",
    type: "FOOD",
    typeVoucher: "RESTAURANT",
    typeDiscount: "AMOUNT",
    discountValue: 50000,
    maxDiscount: 50000,
    minPrice: 500000,
    endDate: "2026-12-31",
    endTime: "23:59",
    eligible: false,
  },
]

// NOTE(BE): số dư thật lấy từ GET /wallets/me.
const MOCK_WALLET_BALANCE = 250000

// NOTE(BE): giỏ thật lấy từ GET /carts?restaurantId=. Mỗi quán là một Cart riêng.
const MOCK_CART_ITEMS: Record<string, CheckoutItem[]> = {
  "rest-1": [
    {
      itemId: "ci-1",
      foodId: "food-1",
      foodName: "Cơm tấm sườn bì chả",
      foodImage: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80",
      unitPrice: 65000,
      quantity: 2,
      options: [
        { groupName: "Chọn cỡ", optionName: "Lớn", priceAdjustment: 10000 },
        { groupName: "Thêm topping", optionName: "Thêm trứng", priceAdjustment: 8000 },
      ],
    },
    {
      itemId: "ci-2",
      foodId: "food-2",
      foodName: "Cơm gà xối mỡ",
      foodImage: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&auto=format&fit=crop&q=80",
      unitPrice: 49000,
      quantity: 1,
      options: [],
    },
  ],
  "rest-2": [
    {
      itemId: "ci-3",
      foodId: "food-6",
      foodName: "Burger bò phô mai",
      foodImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80",
      unitPrice: 79000,
      quantity: 1,
      options: [
        { groupName: "Cỡ", optionName: "Vừa", priceAdjustment: 0 },
      ],
    },
  ],
}

// NOTE(BE): phí giao hàng thật lấy từ GET /ship-fees/calculate
// hoặc từ GET /orders/quote (đã tính sẵn).
const MOCK_SHIP_FEE = 15000

// Đơn giá một dòng = giá món + tổng chênh lệch option.
export const checkoutLineUnitPrice = (item: CheckoutItem) =>
  item.unitPrice + item.options.reduce((sum, option) => sum + option.priceAdjustment, 0)

export const checkoutLineTotal = (item: CheckoutItem) =>
  checkoutLineUnitPrice(item) * item.quantity

export function getCheckoutAddresses() {
  return [...MOCK_ADDRESSES].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
}

export function getDefaultAddress() {
  return MOCK_ADDRESSES.find((address) => address.isDefault) ?? MOCK_ADDRESSES[0]
}

export function getCheckoutItems(restaurantId: string) {
  return MOCK_CART_ITEMS[restaurantId] ?? []
}

// Voucher được đánh dấu đủ điều kiện dựa trên minPrice so với tạm tính.
export function getCheckoutVouchers(foodAmount: number) {
  return MOCK_VOUCHERS.map((voucher) => ({
    ...voucher,
    eligible: foodAmount >= voucher.minPrice,
  }))
}

export function getWalletBalance() {
  return MOCK_WALLET_BALANCE
}

// Tính tóm tắt tiền. Logic bám handleCalculateOrder của BE:
// discount của voucher SHIP chỉ trừ vào phí giao hàng, FOOD chỉ trừ vào tiền món.
export function getCheckoutSummary(restaurantId: string, voucherId?: string): CheckoutSummary {
  const items = getCheckoutItems(restaurantId)
  const foodAmount = items.reduce((sum, item) => sum + checkoutLineTotal(item), 0)
  const shipFee = items.length > 0 ? MOCK_SHIP_FEE : 0
  const voucher = voucherId ? MOCK_VOUCHERS.find((item) => item._id === voucherId) : undefined

  let foodDiscount = 0
  let shipDiscount = 0

  if (voucher) {
    const base = voucher.type === "SHIP" ? shipFee : foodAmount
    const rawDiscount =
      voucher.typeDiscount === "PERCENT"
        ? (base * voucher.discountValue) / 100
        : voucher.discountValue
    const capped = Math.min(rawDiscount, voucher.maxDiscount ?? rawDiscount, base)

    if (voucher.type === "SHIP") {
      shipDiscount = capped
    } else {
      foodDiscount = capped
    }
  }

  const discountAmount = Math.round(foodDiscount + shipDiscount)
  const totalAmount = Math.max(0, Math.round(foodAmount - foodDiscount + (shipFee - shipDiscount)))

  return { foodAmount, shipFee, discountAmount, totalAmount }
}
