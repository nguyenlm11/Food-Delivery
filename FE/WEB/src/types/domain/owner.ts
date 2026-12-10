import type { AccountStatus, SortOrder } from "@/types/common"

export interface OwnerUser {
    _id: string
    fullname: string
    email: string
    phone?: string
    birthday?: string | null
    avatar?: string | null
    status: AccountStatus
}

export interface OwnerItem {
    _id: string
    userId: OwnerUser
    citizenId?: string
    taxCode?: string
    approvalStatus: OwnerApprovalStatus
    rejectionReason?: string
    createdAt?: string
    updatedAt?: string
}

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
