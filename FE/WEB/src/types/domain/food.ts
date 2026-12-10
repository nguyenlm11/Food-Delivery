import type { ContentStatus, SortOrder } from "@/types/common"

export interface Food {
    _id: string
    restaurantId?: string
    menuId?: string | { _id: string; name?: string; status?: ContentStatus }
    name: string
    description: string
    originalPrice: number
    platformPrice: number
    image: string
    status: ContentStatus
}

export interface MenuFoodGroup {
    _id: string
    name: string
    description: string
    status: ContentStatus
    foods: Food[]
}

export interface FoodFilterValues {
    status: "all" | ContentStatus
    menuId: "all" | string
}

export interface GetFoodsQuery {
    restaurantId?: string
    status?: ContentStatus
    menuId?: string
    search?: string
    limit?: number
    page?: number
    sortBy?: string
    sortOrder?: SortOrder
}

export interface CreateFoodBody {
    restaurantId: string
    name: string
    description: string
    originalPrice: number
    image?: string
    menuId: string
    modifierGroupIds?: string[]
}

export interface UpdateFoodBody {
    name?: string
    description?: string
    originalPrice?: number
    image?: string
    menuId?: string
}
