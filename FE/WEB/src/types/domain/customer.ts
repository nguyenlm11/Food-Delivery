import type { AccountStatus, SortOrder } from "@/types/common"

export interface Customer {
    _id: string
    fullname: string
    email: string
    phone?: string
    birthday?: string | null
    avatar?: string | null
    address?: string
    status: AccountStatus
    roleId?: { name?: string }
    createdAt?: string
    updatedAt?: string
}

export interface GetCustomersQuery {
    limit?: number
    page?: number
    search?: string
    status?: AccountStatus
    sortBy?: string
    sortOrder?: SortOrder
}

export interface CustomerFilterValues {
    status: "all" | AccountStatus
}
