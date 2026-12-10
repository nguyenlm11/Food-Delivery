import type { LoginBody } from "@/types/domain/auth"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const login = async (body: LoginBody) => {
    const response = await api.post<ApiResponse<unknown>>("/auth/staff-login", body)
    return response.data
}

export const refreshAccessToken = async () => {
    const response = await api.post<ApiResponse<unknown>>("/auth/refresh-token")
    return response.data
}

export const logout = async () => {
    const response = await api.post<ApiResponse<unknown>>("/auth/logout")
    return response.data
}

export const getMe = async () => {
    const response = await api.get<ApiResponse<unknown>>("/auth/me")
    return response.data
}

export const updateUserStatus = async (userId: string, status: "ACTIVE" | "INACTIVE" | "BLOCKED") => {
    const response = await api.patch<ApiResponse<unknown>>(`/auth/users/${userId}/status`, { status })
    return response.data
}

export const restoreUser = async (userId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/auth/users/${userId}/restore`)
    return response.data
}

export const deleteUser = async (userId: string) => {
    const response = await api.delete<ApiResponse<unknown>>(`/auth/users/${userId}`)
    return response.data
}
