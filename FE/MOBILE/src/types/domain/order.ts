import type { SortOrder } from "@/types/common"
import type { Pagination } from "@/types/core"

export type OrderStatus = "PENDING" | "CONFIRMED" | "DELIVERING" | "DELIVERED" | "CANCELLED"

export type PaymentMethod = "WALLET" | "CASH"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

export interface CreateOrderBody {
    restaurantId: string
    addressId: string
    voucherId?: string
    paymentMethod: PaymentMethod
    note?: string
}

export interface QuoteOrderQuery {
    restaurantId?: string
    addressId?: string
    voucherId?: string
}

export interface GetOrdersQuery {
    status?: OrderStatus
    paymentStatus?: PaymentStatus
    search?: string
    restaurantId?: string
    page?: string | number
    limit?: string | number
    sortBy?: string
    sortOrder?: SortOrder
}

export interface CancelOrderBody {
    reason?: string
}

// Mirrors BE/src/models/order.model.ts
export interface Order {
    _id: string
    orderCode: string
    customerId: string
    restaurantId: string
    ownerId: string
    driverId: string | null
    addressLine: string
    recipientName: string
    recipientPhone: string
    latitude?: number
    longitude?: number
    foodAmount: number
    discountAmount: number
    shipFee: number
    tipAmount: number
    totalAmount: number
    commissionRate: number
    voucherId: string | null
    voucherCode: string | null
    paymentMethod: PaymentMethod
    paymentStatus: PaymentStatus
    status: OrderStatus
    note: string
    cancelledReason: string
    deliveredAt: string | null
    createdAt: string
    updatedAt: string
    items?: OrderItem[]
    // Populated by the BE on list/detail responses
    // (BE/src/services/order.service.ts)
    restaurantName?: string
    restaurantLogo?: string
    driverName?: string
    driverPhone?: string
}

export interface OrderItem {
    _id: string
    orderId: string
    foodId: string
    foodName: string
    foodImage: string
    unitPrice: number
    foodUnitPrice: number
    optionUnitPrice: number
    quantity: number
    totalPrice: number
    createdAt: string
    updatedAt: string
    options?: OrderItemOption[]
}

export interface OrderItemOption {
    _id: string
    orderItemId: string
    modifierOptionId: string
    groupName: string
    optionName: string
    priceAdjustment: number
    platformPrice: number
}

// Shape returned by GET /api/orders/quote
export interface OrderQuote {
    foodAmount: number
    discountAmount: number
    shipFee: number
    tipAmount: number
    totalAmount: number
}

// GET /api/orders/me returns { orders, pagination }
export interface OrderListResponse {
    orders: Order[]
    pagination: Pagination
}
