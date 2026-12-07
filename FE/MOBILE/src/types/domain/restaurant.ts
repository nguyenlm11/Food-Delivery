import type { SortOrder } from "@/types/common"

export type RestaurantStatus = "ACTIVE" | "INACTIVE" | "CLOSED" | "DELETED"

export type RestaurantApprovalStatus = "PENDING" | "APPROVED" | "REJECTED"

export interface GetRestaurantsQuery {
    search?: string
    status?: RestaurantStatus
    categoryIds?: string | string[]
    approvalStatus?: RestaurantApprovalStatus
    page?: string | number
    limit?: string | number
    sortBy?: string
    sortOrder?: SortOrder
}

// Response của BE không type riêng — dùng `any`.
