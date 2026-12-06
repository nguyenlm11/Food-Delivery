import type { Pagination } from "@/types/core"

export type MenuStatus = "ACTIVE" | "INACTIVE" | "DELETED"

export interface GetMenusQuery {
    restaurantId?: string
    status?: MenuStatus
    page?: string | number
    limit?: string | number
}

// Mirrors BE/src/models/menu.model.ts
export interface Menu {
    _id: string
    name: string
    description: string
    restaurantId: string
    status: MenuStatus
    createdAt: string
    updatedAt: string
    // Present only on GET /api/menus, and TRUNCATED to the first 3 entries
    // (BE/src/services/menu.service.ts:166). For a full menu, call
    // GET /api/foods?restaurantId= and group by menuId.
    foodCount?: number
    foods?: FoodPreview[]
}

export interface FoodPreview {
    _id: string
    name: string
    image: string
    platformPrice: number
}

// GET /api/menus returns { menus, pagination }
export interface MenuListResponse {
    menus: Menu[]
    pagination: Pagination
}
