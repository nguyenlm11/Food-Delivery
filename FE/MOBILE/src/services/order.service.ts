import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { CancelOrderBody, CreateOrderBody, GetOrdersQuery, Order, OrderListResponse, OrderQuote, QuoteOrderQuery } from "@/types/domain/order"

// Endpoints: POST /api/orders, GET /api/orders/quote, GET /api/orders/me,
//            GET /api/orders/:orderId, PATCH /api/orders/:orderId/cancel

export const createOrder = (body: CreateOrderBody): Promise<AxiosResponse<{ data: Order }>> => {
    return api.post("/orders", body)
}

export const quoteOrder = (query: QuoteOrderQuery): Promise<AxiosResponse<{ data: OrderQuote }>> => {
    return api.get("/orders/quote", { params: query })
}

export const getMyOrders = (query: GetOrdersQuery = {}): Promise<AxiosResponse<OrderListResponse>> => {
    return api.get("/orders/me", { params: query })
}

export const getOrderById = (orderId: string): Promise<AxiosResponse<{ data: Order }>> => {
    return api.get(`/orders/${orderId}`)
}

export const cancelOrder = (orderId: string, body: CancelOrderBody): Promise<AxiosResponse<{ data: Order }>> => {
    return api.patch(`/orders/${orderId}/cancel`, body)
}
