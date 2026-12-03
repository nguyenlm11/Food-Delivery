import type { GetOrdersQuery } from "@/types/order.type"
import api from "./core/api"

export const getAllOrders = async (query: GetOrdersQuery) => {
    const response = await api.get("/orders", { params: query })
    return response.data
}