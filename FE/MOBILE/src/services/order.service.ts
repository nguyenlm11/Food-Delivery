import api from "@/services/core/api"
import type { CancelOrderBody, CreateOrderBody, GetOrdersQuery, QuoteOrderQuery } from "@/types/domain/order"

// Endpoints: POST /api/orders, GET /api/orders/quote, GET /api/orders/me,
//            GET /api/orders/:orderId, PATCH /api/orders/:orderId/cancel
//
// Response của BE không type riêng — dùng `any`.

export const createOrder = (body: CreateOrderBody) => {
    return api.post("/orders", body)
}

export const quoteOrder = (query: QuoteOrderQuery) => {
    return api.get("/orders/quote", { params: query })
}

export const getMyOrders = (query: GetOrdersQuery = {}) => {
    return api.get("/orders/me", { params: query })
}

export const getOrderById = (orderId: string) => {
    return api.get(`/orders/${orderId}`)
}

export const cancelOrder = (orderId: string, body: CancelOrderBody) => {
    return api.patch(`/orders/${orderId}/cancel`, body)
}
