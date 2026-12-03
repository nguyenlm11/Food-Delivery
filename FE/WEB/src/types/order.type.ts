import type { SortOrder } from "./common.type"

export type OrderStatus = "PENDING" | "CONFIRMED" | "DELIVERING" | "DELIVERED" | "CANCELLED"

//export type PaymentMethod = "WALLET" | "CASH"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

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

export interface OrderFilterValues {
    status: "all" | OrderStatus
    paymentStatus: "all" | PaymentStatus
}

