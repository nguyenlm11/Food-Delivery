import type { CreateVoucherBody, GetVouchersQuery, UpdateVoucherBody } from "@/types/domain/voucher"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const createVoucher = async (body: CreateVoucherBody) => {
    const response = await api.post<ApiResponse<unknown>>("/vouchers", body)
    return response.data
}

export const getAllVouchers = async (query: GetVouchersQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/vouchers", { params: query })
    return response.data
}

export const getVoucherById = async (voucherId: string) => {
    const response = await api.get<ApiResponse<unknown>>(`/vouchers/${voucherId}`)
    return response.data
}

export const updateVoucher = async (voucherId: string, body: UpdateVoucherBody) => {
    const response = await api.patch<ApiResponse<unknown>>(`/vouchers/${voucherId}`, body)
    return response.data
}

export const restoreVoucher = async (voucherId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/vouchers/${voucherId}/restore`)
    return response.data
}

export const updateVoucherStatus = async (voucherId: string, status: "ACTIVE" | "INACTIVE") => {
    const response = await api.patch<ApiResponse<unknown>>(`/vouchers/${voucherId}/status`, { status })
    return response.data
}

export const deleteVoucher = async (voucherId: string) => {
    const response = await api.delete<ApiResponse<unknown>>(`/vouchers/${voucherId}`)
    return response.data
}
