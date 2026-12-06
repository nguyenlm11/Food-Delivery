import type { SortOrder } from "@/types/common"
import type { Pagination } from "@/types/core"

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

// Mirrors BE/src/models/food.model.ts
export interface Food {
    _id: string
    restaurantId: string
    menuId: string
    name: string
    description: string
    // originalPrice is the shop price. platformPrice is what the customer
    // pays — the UI must render platformPrice.
    originalPrice: number
    platformPrice: number
    image: string
    status: FoodStatus
    createdAt: string
    updatedAt: string
}

// GET /api/foods returns { foods, pagination }
export interface FoodListResponse {
    foods: Food[]
    pagination: Pagination
}
