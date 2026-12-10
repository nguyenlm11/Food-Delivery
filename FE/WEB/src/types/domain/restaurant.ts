import type { SortOrder } from "@/types/common"

export interface RestaurantListItem {
    _id: string
    name: string
    description?: string
    logoImage?: string
    coverImage?: string
    phone?: string
    address?: string
    longitude?: number
    latitude?: number
    openTime?: string
    closeTime?: string
    status: RestaurantStatus
    approvalStatus: RestaurantApprovalStatus
    rejectionReason?: string
    commissionRate?: number
    categories: { _id: string; name: string; slug?: string; iconImage?: string }[]
    ownerId?: { _id?: string; userId?: { _id?: string; fullname?: string } }
    userId?: { _id?: string; fullname?: string; email?: string; phone?: string; status?: string }
    createdAt?: string
    updatedAt?: string
}

export type RestaurantStatus = "ACTIVE" | "INACTIVE" | "CLOSED" | "DELETED"

export type RestaurantApprovalStatus = "PENDING" | "APPROVED" | "REJECTED"

export interface GetRestaurantsQuery {
    search?: string
    status?: RestaurantStatus
    categoryIds?: string | string[]
    approvalStatus?: RestaurantApprovalStatus
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: SortOrder
}

export interface RestaurantFilterValues {
    status: "all" | RestaurantStatus
    approvalStatus: "all" | RestaurantApprovalStatus
}

export interface CreateRestaurantBody {
    name: string
    description?: string
    logoImage?: string
    coverImage?: string
    phone: string
    address: string
    longitude: number
    latitude: number
    openTime?: string
    closeTime?: string
    categoryIds: string[]
}

export interface UpdateRestaurantBody {
    name?: string
    description?: string
    phone?: string
    address?: string
    longitude?: number
    latitude?: number
    openTime?: string
    closeTime?: string
}

export interface UpdateRestaurantImageBody {
    logoImage?: string
    coverImage?: string
}
