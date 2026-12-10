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

export type PaymentMethod = "WALLET" | "CASH"

export interface OrderItem {
    _id: string
    orderCode: string
    customerId?: string
    restaurantId?: string
    restaurantName?: string
    restaurantLogo?: string
    ownerId?: string
    driverId?: string | null
    driverName?: string
    driverPhone?: string
    addressLine?: string
    recipientName?: string
    recipientPhone?: string
    totalAmount: number
    foodAmount?: number
    discountAmount?: number
    shipFee?: number
    tipAmount?: number
    commissionRate?: number
    paymentMethod: PaymentMethod
    paymentStatus: PaymentStatus
    status: OrderStatus
    note?: string
    createdAt?: string
    updatedAt?: string
}

export interface OrderFilterValues {
    status: "all" | OrderStatus
    paymentStatus: "all" | PaymentStatus
}
