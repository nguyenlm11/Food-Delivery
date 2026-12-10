import type { ContentStatus, SortOrder } from "@/types/common"

export interface Category {
    _id: string
    name: string
    slug: string
    iconImage: string
    status: ContentStatus
    createdAt?: string
    updatedAt?: string
}

export interface GetCategoriesQuery {
    limit?: number
    page?: number
    search?: string
    status?: ContentStatus
    sortBy?: string
    sortOrder?: SortOrder
}

export interface CategoryFilterValues {
    status: "all" | ContentStatus
}

export interface CreateCategoryBody {
    name: string
    iconImage: string
}

export interface UpdateCategoryBody {
    name?: string
    iconImage?: string
}
