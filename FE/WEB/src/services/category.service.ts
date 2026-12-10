import type { CreateCategoryBody, GetCategoriesQuery, UpdateCategoryBody } from "@/types/domain/category"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const createCategory = async (body: CreateCategoryBody) => {
    const response = await api.post<ApiResponse<unknown>>("/categories", body)
    return response.data
}

export const getAllCategories = async (query: GetCategoriesQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/categories", { params: query })
    return response.data
}

export const getCategoryById = async (categoryId: string) => {
    const response = await api.get<ApiResponse<unknown>>(`/categories/${categoryId}`)
    return response.data
}

export const updateCategory = async (categoryId: string, body: UpdateCategoryBody) => {
    const response = await api.patch<ApiResponse<unknown>>(`/categories/${categoryId}`, body)
    return response.data
}

export const restoreCategory = async (categoryId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/categories/${categoryId}/restore`)
    return response.data
}

export const updateCategoryStatus = async (categoryId: string, status: "ACTIVE" | "INACTIVE") => {
    const response = await api.patch<ApiResponse<unknown>>(`/categories/${categoryId}/status`, { status })
    return response.data
}

export const deleteCategory = async (categoryId: string) => {
    const response = await api.delete<ApiResponse<unknown>>(`/categories/${categoryId}`)
    return response.data
}
