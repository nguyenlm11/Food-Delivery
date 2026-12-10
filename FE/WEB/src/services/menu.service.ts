import type { CreateMenuBody, GetMenusQuery, UpdateMenuBody } from "@/types/domain/menu"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const getMenus = async (query?: GetMenusQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/menus", { params: query })
    return response.data
}

export const getMenuById = async (menuId: string) => {
    const response = await api.get<ApiResponse<unknown>>(`/menus/${menuId}`)
    return response.data
}

export const createMenus = async (body: CreateMenuBody) => {
    const response = await api.post<ApiResponse<unknown>>("/menus", body)
    return response.data
}

export const updateMenu = async (menuId: string, body: UpdateMenuBody) => {
    const response = await api.patch<ApiResponse<unknown>>(`/menus/${menuId}`, body)
    return response.data
}

export const restoreMenu = async (menuId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/menus/${menuId}/restore`)
    return response.data
}

export const updateMenuStatus = async (menuId: string, status: string) => {
    const response = await api.patch<ApiResponse<unknown>>(`/menus/${menuId}/status`, { status })
    return response.data
}

export const deleteMenu = async (menuId: string) => {
    const response = await api.delete<ApiResponse<unknown>>(`/menus/${menuId}`)
    return response.data
}
