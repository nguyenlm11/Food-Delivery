import type { GetOrdersQuery } from "@/types/domain/order"
import api from "./core/api"

export const getAllOrders = async (query: GetOrdersQuery) => {
    const response = await api.get("/orders", { params: query })
    return response.data
}

export const confirmOrder = async (orderId: string) => {
    const response = await api.patch(`/orders/${orderId}/confirm`)
    return response.data
}
