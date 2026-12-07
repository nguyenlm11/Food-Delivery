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

// Response của BE không type riêng — dùng `any`.
