import type { SortOrder } from "@/types/common"

export interface VoucherItem {
    _id: string
    name: string
    description?: string
    code: string
    typeVoucher: VoucherTypeVoucher
    type: VoucherType
    typeDiscount: VoucherTypeDiscount
    discountValue: number
    maxDiscount?: number | null
    minPrice?: number
    startDate: string
    endDate: string
    startTime?: string
    endTime?: string
    maxQuantity?: number | null
    usedQuantity?: number
    status: VoucherStatus
    restaurantId?: string | null
    createdAt?: string
    updatedAt?: string
}

export type VoucherTypeVoucher = "SYSTEM" | "RESTAURANT"

export type VoucherType = "FOOD" | "SHIP"

export type VoucherTypeDiscount = "AMOUNT" | "PERCENT"

export type VoucherStatus = "ACTIVE" | "INACTIVE" | "EXPIRED" | "DELETED"

export interface GetVouchersQuery {
    limit?: number
    page?: number
    search?: string
    typeVoucher?: VoucherTypeVoucher
    type?: VoucherType
    typeDiscount?: VoucherTypeDiscount
    status?: VoucherStatus
    restaurantId?: string
    date?: string
    sortBy?: string
    sortOrder?: SortOrder
}

export interface VoucherFilterValues {
    typeVoucher: "all" | VoucherTypeVoucher
    type: "all" | VoucherType
    typeDiscount: "all" | VoucherTypeDiscount
    status: "all" | VoucherStatus
}

export interface CreateVoucherBody {
    name?: string
    description?: string
    code?: string
    typeVoucher?: VoucherTypeVoucher
    type?: VoucherType
    typeDiscount?: VoucherTypeDiscount
    discountValue?: number
    maxDiscount?: number | null
    minPrice?: number
    maxQuantity?: number | null
    startDate?: string
    endDate?: string
    startTime?: string
    endTime?: string
    restaurantId?: string | null
}

export interface UpdateVoucherBody {
    maxQuantity?: number | null
}
