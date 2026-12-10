import type { GetOwnersQuery } from "@/types/domain/owner"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const getAllOwners = async (query: GetOwnersQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/owners", { params: query })
    return response.data
}

export const approveOwner = async (ownerId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/owners/${ownerId}/approve`)
    return response.data
}

export const rejectOwner = async (ownerId: string, rejectionReason: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/owners/${ownerId}/reject`, { rejectionReason })
    return response.data
}
