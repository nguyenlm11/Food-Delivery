import type { SortOrder } from "@/types/common"

export type OrderStatus = "PENDING" | "CONFIRMED" | "DELIVERING" | "DELIVERED" | "CANCELLED"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

export interface GetOrdersQuery {
    status?: OrderStatus
    paymentStatus?: PaymentStatus
    search?: string
    restaurantId?: string
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: SortOrder
}

export interface OrderFilterValues {
    status: "all" | OrderStatus
    paymentStatus: "all" | PaymentStatus
}
