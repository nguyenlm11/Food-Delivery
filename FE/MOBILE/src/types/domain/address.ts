import type { Pagination } from "@/types/core"

export type AddressLabel = "HOME" | "OFFICE"

export interface CreateAddressBody {
    label?: AddressLabel
    recipientName?: string
    recipientPhone?: string
    addressLine?: string
    longitude: number
    latitude: number
    isDefault?: boolean
}

export interface UpdateAddressBody {
    label: AddressLabel
    recipientName?: string
    recipientPhone?: string
    addressLine?: string
    longitude?: number
    latitude?: number
}

export interface GetAddressesQuery {
    page?: number
    limit?: number
}

// GET /api/addresses/me returns { addresses, pagination }
export interface AddressListResponse {
    addresses: Address[]
    pagination: Pagination
}

// Mirrors BE/src/models/address.model.ts
export interface Address {
    _id: string
    customerId: string
    label: AddressLabel
    recipientName: string
    recipientPhone: string
    addressLine: string
    longitude: number
    latitude: number
    isDefault: boolean
    createdAt: string
    updatedAt: string
}
