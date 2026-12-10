import type { CreateShipFeeBody, GetShipFeesQuery, UpdateShipFeeBody } from "@/types/domain/shipfee"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const createShipFee = async (body: CreateShipFeeBody) => {
    const response = await api.post<ApiResponse<unknown>>("/ship-fees", body)
    return response.data
}

export const getAllShipFee = async (query: GetShipFeesQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/ship-fees", { params: query })
    return response.data
}

export const getShipFeeById = async (shipFeeId: string) => {
    const response = await api.get<ApiResponse<unknown>>(`/ship-fees/${shipFeeId}`)
    return response.data
}

export const updateShipFee = async (shipFeeId: string, body: UpdateShipFeeBody) => {
    const response = await api.patch<ApiResponse<unknown>>(`/ship-fees/${shipFeeId}`, body)
    return response.data
}

export const restoreShipFee = async (shipFeeId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/ship-fees/${shipFeeId}/restore`)
    return response.data
}

export const updateShipFeeStatus = async (shipFeeId: string, status: "ACTIVE" | "INACTIVE") => {
    const response = await api.patch<ApiResponse<unknown>>(`/ship-fees/${shipFeeId}/status`, { status })
    return response.data
}

export const deleteShipFee = async (shipFeeId: string) => {
    const response = await api.delete<ApiResponse<unknown>>(`/ship-fees/${shipFeeId}`)
    return response.data
}
