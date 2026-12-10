import type { AccountStatus, SortOrder } from "@/types/common"

export interface DriverUser {
    _id: string
    fullname: string
    email: string
    phone?: string
    birthday?: string | null
    avatar?: string | null
    status: AccountStatus
}

export interface DriverItem {
    _id: string
    userId: DriverUser
    citizenId?: string
    vehicleModel?: string
    licensePlate?: string
    presenceStatus: DriverPresenceStatus
    workStatus: DriverWorkStatus
    createdAt?: string
    updatedAt?: string
}

export type DriverPresenceStatus = "ONLINE" | "OFFLINE"

export type DriverWorkStatus = "IDLE" | "BUSY" | "OFF_DUTY"

export interface GetDriversQuery {
    limit?: number
    page?: number
    search?: string
    presenceStatus?: DriverPresenceStatus
    workStatus?: DriverWorkStatus
    status?: AccountStatus
    sortBy?: string
    sortOrder?: SortOrder
}

export interface DriverFilterValues {
    status: "all" | AccountStatus
    presenceStatus: "all" | DriverPresenceStatus
    workStatus: "all" | DriverWorkStatus
}

export interface CreateDriverBody {
    fullname: string
    email: string
    birthday: string
    address: string
    phone: string
    citizenId: string
    citizenImages?: {
        front?: string
        back?: string
    }
    driverLicenseId: string
    vehicleModel: string
    vehicleRegistrationId: string
    licensePlate: string
    bankAccount: {
        bankName: string
        accountNumber: string
        accountHolder: string
    }
}
