import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { Cart, CreateCartBody } from "@/types/domain/cart"

// Endpoints: POST /api/carts, GET /api/carts, DELETE /api/carts,
//            DELETE /api/carts/items/:itemId
//
// The cart is scoped per restaurant — restaurantId is a required query
// param on GET and DELETE.

export const addCartItem = (body: CreateCartBody): Promise<AxiosResponse<{ data: Cart }>> => {
    return api.post("/carts", body)
}

export const getCart = (restaurantId?: string): Promise<AxiosResponse<{ data: Cart }>> => {
    return api.get("/carts", { params: { restaurantId } })
}

export const clearCart = (restaurantId?: string): Promise<AxiosResponse<unknown>> => {
    return api.delete("/carts", { params: { restaurantId } })
}

export const removeCartItem = (itemId: string): Promise<AxiosResponse<unknown>> => {
    return api.delete(`/carts/items/${itemId}`)
}
