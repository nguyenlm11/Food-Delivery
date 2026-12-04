import type { AccountStatus, SortOrder } from "@/types/common"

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
