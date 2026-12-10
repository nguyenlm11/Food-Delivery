import type { GetOrdersQuery } from "@/types/domain/order"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const getAllOrders = async (query: GetOrdersQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/orders", { params: query })
    return response.data
}

export const confirmOrder = async (orderId: string) => {
    const response = await api.patch<ApiResponse<unknown>>(`/orders/${orderId}/confirm`)
    return response.data
}
