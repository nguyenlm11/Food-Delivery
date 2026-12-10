import type { CreateDriverBody, GetDriversQuery } from "@/types/domain/driver"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const createDriver = async (body: CreateDriverBody) => {
    const response = await api.post<ApiResponse<unknown>>("/drivers", body)
    return response.data
}

export const getAllDrivers = async (query: GetDriversQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/drivers", { params: query })
    return response.data
}

export const getDriverById = async (driverId: string) => {
    const response = await api.get<ApiResponse<unknown>>(`/drivers/${driverId}`)
    return response.data
}