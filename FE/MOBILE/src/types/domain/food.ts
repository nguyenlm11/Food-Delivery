import type { SortOrder } from "@/types/common"

export type FoodStatus = "ACTIVE" | "INACTIVE" | "DELETED"

export interface GetFoodsQuery {
    restaurantId?: string
    menuId?: string
    status?: FoodStatus
    search?: string
    page?: string | number
    limit?: string | number
    sortBy?: string
    sortOrder?: SortOrder
}

// Response của BE không type riêng — dùng `any`.
