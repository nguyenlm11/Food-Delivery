import type { ContentStatus, SortOrder } from "@/types/common"

export interface ModifierOption {
    _id: string
    modifierGroupId: string
    name: string
    priceAdjustment: number
    platformPrice: number
    status: ContentStatus
}

export interface ModifierGroup {
    _id: string
    restaurantId?: string
    name: string
    minSelect: number
    maxSelect: number
    status: ContentStatus
    options?: ModifierOption[]
}

export interface ModifierFilterValues {
    status: "all" | ContentStatus
}

export interface CreateModifierGroupBody {
    restaurantId: string
    name: string
    minSelect: number
    maxSelect: number
    options: {
        name: string
        priceAdjustment: number
    }[]
}

export interface UpdateModifierGroupBody {
    name?: string
    minSelect?: number
    maxSelect?: number
}

export interface GetModifierGroupsQuery {
    restaurantId?: string
    search?: string
    status?: ContentStatus
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: SortOrder
}
