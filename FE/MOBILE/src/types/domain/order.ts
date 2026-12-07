import type { SortOrder } from "@/types/common"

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

// Response của BE không type riêng — dùng `any`.
