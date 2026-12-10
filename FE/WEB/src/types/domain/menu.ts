import type { ContentStatus, SortOrder } from "@/types/common"
import type { Food } from "@/types/domain/food"

export interface Menu {
    _id: string
    restaurantId?: string
    name: string
    description: string
    status: ContentStatus
}

export interface MenuListItem extends Menu {
    foodCount?: number
    foods: Food[]
}

export interface GetMenusQuery {
    restaurantId?: string
    limit?: number
    page?: number
    search?: string
    status?: ContentStatus
    sortBy?: string
    sortOrder?: SortOrder
}

export interface MenuFilterValues {
    status: "all" | ContentStatus
}

export interface CreateMenuBody {
    restaurantId: string
    menus: {
        name: string
        description?: string
    }[]
}

export interface UpdateMenuBody {
    name?: string
    description?: string
}
