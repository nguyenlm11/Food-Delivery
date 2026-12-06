import type { SortOrder } from "@/types/common"
import type { Pagination } from "@/types/core"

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

// Mirrors BE/src/models/restaurant.model.ts
export interface Restaurant {
    _id: string
    ownerId: string
    name: string
    description: string
    logoImage: string
    coverImage: string
    phone: string
    address: string
    longitude: number
    latitude: number
    openTime: string
    closeTime: string
    status: RestaurantStatus
    approvalStatus: RestaurantApprovalStatus
    categoryIds: string[]
    createdAt: string
    updatedAt: string
}

// GET /api/restaurants returns { restaurants, pagination }
export interface RestaurantListResponse {
    restaurants: Restaurant[]
    pagination: Pagination
}
