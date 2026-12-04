import type { AccountStatus, SortOrder } from "@/types/common"

export type OwnerApprovalStatus = "PENDING" | "APPROVED" | "REJECTED"

export interface GetOwnersQuery {
    limit?: number
    page?: number
    search?: string
    approvalStatus?: OwnerApprovalStatus
    status?: AccountStatus
    sortBy?: string
    sortOrder?: SortOrder
}

export interface OwnerFilterValues {
    status: "all" | AccountStatus
    approvalStatus: "all" | OwnerApprovalStatus
}
